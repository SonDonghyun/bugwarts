package com.example.magicbug.domain.book.service;

import com.example.magicbug.domain.book.dto.response.InteractionRes;
import com.example.magicbug.domain.book.dto.response.ReadingSentenceRes;
import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.book.repository.BookRepository;
import com.example.magicbug.domain.interaction.repository.BookInteractionRepository;
import com.example.magicbug.domain.member.memberbook.repository.MemberBookRepository;
import com.example.magicbug.domain.member.memberpage.repository.MemberPageRepository;
import com.example.magicbug.domain.member.repository.MemberRepository;
import com.example.magicbug.domain.page.entity.Page;
import com.example.magicbug.domain.page.repository.PageAacRepository;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.RequiredArgsConstructor;
import lombok.Setter;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.io.Serializable;
import java.util.List;

@Service
@RequiredArgsConstructor
public class BookDtoService {
    private final BookRepository bookRepository;
    private final MemberBookRepository memberBookRepository;
    private final BookInteractionRepository bookInteractionRepository;
    private final MemberPageRepository memberPageRepository;
    private final MemberRepository memberRepository;
    private final PageAacRepository pageAacRepository;

    @Cacheable("BookDto")
    public BookDto getBook(long bookId) {
        Book book = bookRepository.getById(bookId);
        List<Page> pages=book.getPages();
        List<InteractionRes> interactions = bookInteractionRepository.findByBookId(book.getId()).stream()
                .map(bi -> InteractionRes.from(bi.getId().getInteractionId()))
                .toList();

        List<ReadingSentenceRes> readingSentences = book.getPages().stream()
                .map(page -> new ReadingSentenceRes(
                        page.getReadingSentence()
                )).toList();
        for(Page page : pages) {
            page.getPageInteractions(); //lazy loading 방지
        }
        return new BookDto(book, pages, interactions, readingSentences);
    }

    @Getter
    @Setter
    @AllArgsConstructor
    public static class BookDto implements Serializable {
        private Book book;
        private List<Page> pages;
        private List<InteractionRes> interactions;
        private List<ReadingSentenceRes> readingSentences;
    }
}
