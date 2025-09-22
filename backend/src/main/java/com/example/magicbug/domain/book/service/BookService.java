package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.dto.response.InteractionRes;
import com.example.magicbug.domain.book.dto.response.ReadingSentenceRes;
import com.example.magicbug.domain.member.entity.Member;
import com.example.magicbug.domain.member.exception.MemberNotFoundException;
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
import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.page.entity.PageAac;
import com.example.magicbug.domain.page.repository.PageAacRepository;


import com.example.magicbug.domain.page.repository.PageRepository;
import java.util.List;

import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final MemberBookRepository memberBookRepository;
    private final BookInteractionRepository bookInteractionRepository;
    private final MemberPageRepository memberPageRepository;
    private final MemberRepository memberRepository;
    private final PageAacRepository pageAacRepository;
    private final BookDtoService bookDtoService;

    //TODO: 레포지토리로 다 옮기기 or mapper로 빼기. 서비스에서는 진행 흐름만 알 수 있게...
    //TODO: JWT
    public BookDetailRes getBookDetail(long bookId, Long userId) {
        BookDtoService.BookDto bookDto=bookDtoService.getBook(bookId);
        Book book = bookRepository.getById(bookId);
        Member member = memberRepository.findById(userId).orElseThrow(MemberNotFoundException::new);

        int totalPages = bookDto.getPages().size();

        int readPages = memberBookRepository.findById(MemberBookId.of(member, book))
            .map(MemberBook::getReadPage)
            .orElse(0);

        int progress = (totalPages > 0) ? (int) ((readPages * 100.0) / totalPages) : 0;

        List<InteractionRes> interactions = bookDto.getInteractions();

        List<ReadingSentenceRes> readingSentences = bookDto.getReadingSentences();

        List<PageRes> pages = bookDto.getPages().stream()
            .map(page -> {
                String recordUrl = memberPageRepository.findById(MemberPageId.of(member, page))
                    .map(MemberPage::getUrl)
                    .orElse(null);

                String pageUrl = page.getUrl();

                List<PageAac> pageAacs = pageAacRepository.findByPageId(page.getId());

                List<AacRes> aacs = pageAacs.stream()
                    .map(pa -> new AacRes(
                        pa.getId().getAacId().getId(),
                        pa.getId().getAacId().getName(),
                        pa.getId().getAacId().getUrl()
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
}

