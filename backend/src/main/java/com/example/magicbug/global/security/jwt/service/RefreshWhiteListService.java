package com.example.magicbug.global.security.jwt.service;

import java.time.Duration;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataAccessException;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.script.DefaultRedisScript;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class RefreshWhiteListService {

    private final StringRedisTemplate stringRedisTemplate;

    // 현재 기기(fid)에서 허용된 RT의 jti 키
    private String rtKey(long userId, String fid) { return "rt:%d:%s".formatted(userId, fid); }
    // 이전에 사용했던 키 -> 재사용 공격 탐지용
    private String usedKey(String jti) { return "rt-used:" + jti; }

    // fid에 허용할 jti 할당
    public void allow(long userId, String fid, String jti, Duration ttl) {
        stringRedisTemplate.opsForValue().set(rtKey(userId, fid), jti, ttl);
    }
    // 현재 허용된 jti 조회
    public String currentJti(long userId, String fid) {
        return stringRedisTemplate.opsForValue().get(rtKey(userId, fid));
    }
    // 재사용 공격 탐지를 위해 과거에 사용된 jti이면 즉시 거절
    public boolean isUsed(String jti) {
        return stringRedisTemplate.hasKey(usedKey(jti));
    }
    // RT 회전 수행
    public boolean rotate(
        long memberId,
        String fid,
        String oldJti,
        String newJti,
        Duration newTtl,
        Duration oldTtl
    ) {
        String script =
            "local current = redis.call('GET', KEYS[1]); " +
                "if current ~= ARGV[1] then return 0 end; " +
                "redis.call('SET', KEYS[2], '1', 'EX', ARGV[4]); " +
                "redis.call('SET', KEYS[1], ARGV[2], 'EX', ARGV[3]); " +
                "return 1;";
        try {
            Long ok = stringRedisTemplate.execute(
                new DefaultRedisScript<>(script, Long.class),
                List.of(rtKey(memberId, fid), usedKey(oldJti)),   // KEYS
                oldJti,                                 // ARGV[1]
                newJti,                                 // ARGV[2]
                String.valueOf(newTtl.toSeconds()),     // ARGV[3]
                String.valueOf(oldTtl.toSeconds())      // ARGV[4]
            );
            return ok == 1L;
        } catch (DataAccessException e) {
            return false;
        }
    }
    // 로그아웃, 탈퇴 등 fid에 할당된 RT 제거
    public void revoke(long userId, String fid) {
        stringRedisTemplate.delete(rtKey(userId, fid));
    }
}
