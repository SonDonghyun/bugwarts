package com.example.magicbug.domain.member.memberbook.entity;

import jakarta.persistence.Embeddable;
import java.io.Serializable;
import lombok.AllArgsConstructor;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
public class MemberBookId implements Serializable {
    private Long memberId;
    private Long bookId;
}
