package com.example.magicbug.domain.book.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
@Slf4j
public class BookFTSSetup {

    private final JdbcTemplate jdbcTemplate;

    @EventListener(ApplicationReadyEvent.class)
    public void setupBookFTS() {
        log.info("Book FTS 설정 시작...");

        try {
            // 1. 테이블 존재 확인
            checkTableExists();

            // 2. search_vector 컬럼 확인 및 추가
            ensureSearchVectorColumn();

            // 3. 트리거 함수 생성
            createTriggerFunction();

            // 4. 트리거 생성
            createTrigger();

            // 5. 인덱스 생성
            createIndex();

            // 6. 기존 데이터 업데이트
            updateExistingData();

            log.info("Book FTS 설정 완료");
        } catch (Exception e) {
            log.error("Book FTS 설정 실패", e);
        }
    }

    private void checkTableExists() {
        String sql = """
            SELECT EXISTS (
                SELECT 1 FROM information_schema.tables 
                WHERE table_name = 'book'
            )
            """;

        Boolean exists = jdbcTemplate.queryForObject(sql, Boolean.class);
        if (!Boolean.TRUE.equals(exists)) {
            throw new RuntimeException("book 테이블이 존재하지 않습니다");
        }
        log.info("book 테이블 확인됨");
    }

    private void ensureSearchVectorColumn() {
        try {
            // 컬럼 존재 확인
            String checkSql = """
                SELECT EXISTS (
                    SELECT 1 FROM information_schema.columns 
                    WHERE table_name = 'book' AND column_name = 'search_vector'
                )
                """;

            Boolean exists = jdbcTemplate.queryForObject(checkSql, Boolean.class);

            if (!Boolean.TRUE.equals(exists)) {
                // 컬럼 추가
                String addColumnSql = "ALTER TABLE book ADD COLUMN search_vector tsvector";
                jdbcTemplate.execute(addColumnSql);
                log.info("search_vector 컬럼 추가됨");
            } else {
                log.info("search_vector 컬럼이 이미 존재함");
            }
        } catch (Exception e) {
            log.error("search_vector 컬럼 설정 실패: {}", e.getMessage());
            throw e;
        }
    }

    private void createTriggerFunction() {
        String sql = """
            CREATE OR REPLACE FUNCTION update_book_search_vector()
            RETURNS TRIGGER AS $$
            BEGIN
                NEW.search_vector := 
                    setweight(to_tsvector('simple', coalesce(NEW.title, '')), 'A') ||
                    setweight(to_tsvector('simple', coalesce(NEW.plot, '')), 'B');
                RETURN NEW;
            END;
            $$ LANGUAGE plpgsql
            """;

        jdbcTemplate.execute(sql);
        log.info("트리거 함수 생성됨");
    }

    private void createTrigger() {
        try {
            String sql = """
                DROP TRIGGER IF EXISTS book_search_update ON book;
                CREATE TRIGGER book_search_update
                    BEFORE INSERT OR UPDATE ON book
                    FOR EACH ROW
                    EXECUTE FUNCTION update_book_search_vector()
                """;

            jdbcTemplate.execute(sql);
            log.info("트리거 생성됨");
        } catch (Exception e) {
            log.error("트리거 생성 실패: {}", e.getMessage());
            throw e;
        }
    }

    private void createIndex() {
        try {
            // 인덱스 존재 확인
            String checkIndexSql = """
                SELECT EXISTS (
                    SELECT 1 FROM pg_indexes 
                    WHERE tablename = 'book' AND indexname = 'book_search_idx'
                )
                """;

            Boolean indexExists = jdbcTemplate.queryForObject(checkIndexSql, Boolean.class);

            if (!Boolean.TRUE.equals(indexExists)) {
                String createIndexSql = """
                    CREATE INDEX book_search_idx ON book USING GIN(search_vector)
                    """;

                jdbcTemplate.execute(createIndexSql);
                log.info("GIN 인덱스 생성됨");
            } else {
                log.info("GIN 인덱스가 이미 존재함");
            }
        } catch (Exception e) {
            log.error("인덱스 생성 실패: {}", e.getMessage());
            throw e;
        }
    }

    private void updateExistingData() {
        try {
            String sql = """
                UPDATE book 
                SET search_vector = 
                    setweight(to_tsvector('simple', coalesce(title, '')), 'A') ||
                    setweight(to_tsvector('simple', coalesce(plot, '')), 'B')
                WHERE search_vector IS NULL
                """;

            int updated = jdbcTemplate.update(sql);
            log.info("기존 Book 데이터 {} 건 업데이트", updated);
        } catch (Exception e) {
            log.error("기존 데이터 업데이트 실패: {}", e.getMessage());
            throw e;
        }
    }
}
