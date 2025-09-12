package com.example.magicbug.domain.userpage.service;

import com.example.magicbug.domain.book.entity.Page;
import com.example.magicbug.domain.book.repository.PageRepository;
import com.example.magicbug.domain.user.entity.Users;
import com.example.magicbug.domain.user.repository.UserRepository;
import com.example.magicbug.domain.userpage.entity.UserPage;
import com.example.magicbug.domain.userpage.repository.UserPageRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserPageService {

    private final UserPageRepository userPageRepository;
    private final UserRepository userRepository;
    private final PageRepository pageRepository;

    @Value("${spring.cloud.aws.s3.bucket}")
    private String bucketName;

    @Transactional
    public UserPage saveRecording(Long userId, Long pageId, String fileName) {
        Users user = userRepository.findById(userId)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 사용자입니다."));
        Page page = pageRepository.findById(pageId)
            .orElseThrow(() -> new IllegalArgumentException("존재하지 않는 페이지입니다."));

        String fileUrl = "https://" + bucketName + ".s3.amazonaws.com/" + fileName;

        UserPage userPage = UserPage.of(user, page, fileUrl);
        return userPageRepository.save(userPage);
    }
}
