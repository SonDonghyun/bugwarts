package com.example.magicbug.domain.interaction.repository;

import com.example.magicbug.domain.book.entity.Book;
import com.example.magicbug.domain.interaction.entity.BookInteraction;
import com.example.magicbug.domain.interaction.entity.BookInteraction.BookInteractionId;
import com.example.magicbug.domain.interaction.exception.NotFoundBookInteractionException;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

public interface BookInteractionRepository extends JpaRepository<BookInteraction, BookInteractionId> {

    @Query("SELECT bi FROM BookInteraction bi WHERE bi.id.bookId.id = :bookId")
    List<BookInteraction> findByBookId(Long bookId);

}
