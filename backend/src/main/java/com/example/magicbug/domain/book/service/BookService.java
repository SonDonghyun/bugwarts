package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.dto.response.BookSearchRequest;
import com.example.magicbug.domain.book.dto.response.InteractionRes;
import com.example.magicbug.domain.book.dto.response.ReadingSentenceRes;
import com.example.magicbug.domain.book.dto.response.TodayPickRes;
import com.example.magicbug.domain.book.exception.InvalidVolumeRangeException;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.exception.MemberNotFoundException;
import com.example.magicbug.domain.member.memberbook.dto.response.RecentBookRes;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook.MemberBookId;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage.MemberPageId;
import com.example.magicbug.domain.member.repository.MemberRepository;
import com.example.magicbug.domain.page.dto.response.AacRes;
import com.example.magicbug.domain.book.dto.response.BookDetailRes;
import com.example.magicbug.domain.page.dto.response.PageInteractionRes;
import com.example.magicbug.domain.page.dto.response.PageRes;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import com.example.magicbug.domain.book.repository.BookRepository;
import com.example.magicbug.domain.member.memberbook.repository.MemberBookRepository;
import com.example.magicbug.domain.interaction.repository.BookInteractionRepository;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.repository.MemberPageRepository;
import com.example.magicbug.domain.page.entity.PageAac;
import com.example.magicbug.domain.page.repository.PageAacRepository;
import com.example.magicbug.domain.page.repository.PageRepository;
import java.util.Arrays;
import java.time.LocalDate;
import java.time.ZoneId;
import java.util.List;
import java.util.Optional;
import java.util.stream.Collectors;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;

@Service
@Slf4j
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final MemberBookRepository memberBookRepository;
    private final BookInteractionRepository bookInteractionRepository;
    private final MemberPageRepository memberPageRepository;
    private final MemberRepository memberRepository;
    private final PageAacRepository pageAacRepository;
    private final PageRepository pageRepository;

    private String preprocessSearchTerm(String term) {
        log.info("전처리 입력: '{}'", term);
        if (term == null || term.trim().isEmpty()) {
            return null;
        }

        String processed = Arrays.stream(term.trim().split("\\s+"))
                .filter(s -> !s.isEmpty())
                .map(s -> s.replaceAll("[^\\w가-힣0-9]", ""))
                .filter(s -> !s.isEmpty())
                .collect(Collectors.joining(" & "));

        log.info("전처리 결과: '{}' -> '{}'", term, processed);
        return processed.isEmpty() ? null : processed;
    }

    private RecentBookRes convertToBookRes(Book book, long id) {
        MemberBookId memberBookId=MemberBookId.of(memberRepository.getById(id),book);
        Optional<MemberBook> memberBook=memberBookRepository.findById(memberBookId);
        if(memberBook.isPresent()) {return RecentBookRes.from(memberBook.get());}
        else  {return new RecentBookRes(book.getId(),book.getTitle(),book.getCover(),0,book.getTotalPage(),0);}
    }

    public Page<RecentBookRes> searchBooks(BookSearchRequest request) {
        String processedQuery = preprocessSearchTerm(request.getKeyword());
        Pageable pageable = PageRequest.of(request.getPage(), request.getSize());

        if (processedQuery == null || processedQuery.trim().isEmpty()) {
            Page<Book> page=searchByFiltersOnly(request, pageable);
            return page.map(book -> convertToBookRes(book,request.getUserId()));
        }

        return searchWithFTS(request, processedQuery, pageable).map(book -> convertToBookRes(book,request.getUserId()));
    }

    private Page<Book> searchWithFTS(BookSearchRequest request, String processedQuery, Pageable pageable) {
        // 깔끔하게 Page<Book> 사용
        Integer minPage = null;
        Integer maxPage = null;

        if (request.getVolume() != null && !request.getVolume().isEmpty()) {
            minPage = request.getVolume().get(0);

            if(request.getVolume().size() > 2) {
                throw new InvalidVolumeRangeException();
            } else if (request.getVolume().size() > 1) {
                maxPage = request.getVolume().get(1);
            }
        }

        return bookRepository.searchBooks(
                processedQuery,
                request.getProtagonist(),
                minPage,
                maxPage,
                pageable
        );
    }

    private Page<Book> searchByFiltersOnly(BookSearchRequest request, Pageable pageable) {
        Integer minPage = null;
        Integer maxPage = null;

        if (request.getVolume() != null && !request.getVolume().isEmpty()) {
            minPage = request.getVolume().get(0);

            if(request.getVolume().size() > 2) {
                throw new InvalidVolumeRangeException();
            } else if (request.getVolume().size() > 1) {
                maxPage = request.getVolume().get(1);
            }
        }

        return bookRepository.findByFiltersOnly(
                request.getProtagonist(),
                minPage,
                maxPage,
                pageable
        );
    }


    //TODO: 레포지토리로 다 옮기기 or mapper로 빼기. 서비스에서는 진행 흐름만 알 수 있게...
    //TODO: JWT
    public BookDetailRes getBookDetail(long bookId, Long memberId) {
        Book book = bookRepository.getById(bookId);
        Member member = memberRepository.findById(memberId).orElseThrow(MemberNotFoundException::new);

        MemberBookId memberBookId = MemberBookId.of(member, book);
        MemberBook memberBook = memberBookRepository.findById(memberBookId)
            .orElseGet(() -> memberBookRepository.save(MemberBook.of(member, book, 0)));

        int totalPages = book.getPages().size();
        int readPages = memberBookRepository.findById(MemberBookId.of(member, book))
            .map(MemberBook::getReadPage).orElse(0);

        long totalRecordable = pageRepository.countRecordablePages(book.getId());
        long recorded        = memberPageRepository.countRecordedPagesForBook(member.getId(), book.getId());
        int progress = (totalRecordable > 0) ? (int)((recorded * 100.0) / totalRecordable) : 0;

        List<InteractionRes> interactions = bookInteractionRepository.findByBookId(book.getId()).stream()
                .map(bi -> InteractionRes.from(bi.getId().getInteractionId()))
                .toList();


        List<ReadingSentenceRes> readingSentences = book.getPages().stream()
            .filter(page -> page.getReadingSentence() != null)
            .map(page -> new ReadingSentenceRes(page.getReadingSentence()))
            .toList();

        List<PageRes> pages = book.getPages().stream()
            .map(page -> {
                String recordUrl = memberPageRepository.findById(MemberPageId.of(member, page))
                    .map(MemberPage::getUrl)
                    .orElse(null);

                String pageUrl = page.getUrl();

                String storyMap = page.getStoryMap();

                List<PageAac> pageAacs = pageAacRepository.findByPageId(page.getId());

                List<AacRes> aacs = pageAacs.stream()
                    .map(pa -> new AacRes(
                        pa.getId().getAacId().getId(),
                        pa.getId().getAacId().getName(),
                        pa.getId().getAacId().getUrl(),
                        pa.getId().getAacId().getLottie()
                    ))
                    .toList();

                List<PageInteractionRes> pageInteractions = page.getPageInteractions().stream()
                    .map(pi -> PageInteractionRes.from(pi.getInteraction()))
                    .toList();

                return new PageRes(
                    page.getPageNumber(),
                    page.getContent(),
                    page.getReadingSentence(),
                    pageUrl,
                    recordUrl,
                    storyMap,
                    aacs,
                    pageInteractions
                );
            })
            .toList();

        return new BookDetailRes(
            book.getId(),
            book.getTitle(),
            book.getPlot(),
            book.getCover(),
            totalPages,
            readPages,
            progress,
            interactions,
            readingSentences,
            pages
        );
    }

    public List<TodayPickRes> todayPick(Long memberId) {
        if(memberId != 0) {
            memberRepository.findById(memberId)
                .orElseThrow(MemberNotFoundException::new);
        }

        String dayKey  = LocalDate.now(ZoneId.of("Asia/Seoul")).toString();

        return bookRepository.findTodayDeterministic(dayKey, memberId);
    }
}

