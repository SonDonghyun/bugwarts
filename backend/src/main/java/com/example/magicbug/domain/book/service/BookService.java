package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.dto.response.InteractionRes;
import com.example.magicbug.domain.page.dto.response.AacRes;
import com.example.magicbug.domain.book.dto.response.BookDetailRes;
import com.example.magicbug.domain.page.dto.response.PageRes;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.member.memberbook.entity.MemberBook;
import com.example.magicbug.domain.member.memberbook.entity.MemberBookId;
import com.example.magicbug.domain.book.repository.BookRepository;
import com.example.magicbug.domain.member.memberbook.repository.MemberBookRepository;
import com.example.magicbug.domain.interaction.repository.BookInteractionRepository;
import com.example.magicbug.domain.member.memberpage.entity.MemberPage;
import com.example.magicbug.domain.member.memberpage.entity.MemberPageId;
import com.example.magicbug.domain.member.memberpage.repository.MemberPageRepository;
import java.util.List;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class BookService {

    private final BookRepository bookRepository;
    private final MemberBookRepository memberBookRepository;
    private final BookInteractionRepository bookInteractionRepository;
    private final MemberPageRepository memberPageRepository;

    public BookDetailRes getBookDetail(Long bookId, Long userId) {
        Book book = bookRepository.getById(bookId);

        int totalPages = book.getPages().size();

        int readPages = memberBookRepository.findById(new MemberBookId(userId, bookId))
            .map(MemberBook::getReadPage)
            .orElse(0);

        int progress = (totalPages > 0) ? (int) ((readPages * 100.0) / totalPages) : 0;

        List<InteractionRes> interactions = bookInteractionRepository.findByBook(book).stream()
            .map(bi -> InteractionRes.from(bi.getInteraction()))
            .toList();

        List<PageRes> pages = book.getPages().stream()
            .map(page -> {
                String recordUrl = memberPageRepository.findById(new MemberPageId(userId, page.getId()))
                    .map(MemberPage::getUrl)
                    .orElse(null);

                List<AacRes> aacs = page.getPageAacs().stream()
                    .map(pa -> new AacRes(
                        pa.getAac().getId(),
                        pa.getAac().getName(),
                        pa.getAac().getUrl()
                    ))
                    .toList();

                return new PageRes(
                    page.getPageNumber(),
                    page.getContent(),
                    page.getReadingSentence(),
                    recordUrl,
                    aacs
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
            pages
        );
    }
}

