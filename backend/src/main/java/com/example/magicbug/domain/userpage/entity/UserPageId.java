package com.example.magicbug.domain.userpage.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;
import java.io.Serializable;
import lombok.AllArgsConstructor;
import lombok.EqualsAndHashCode;
import lombok.Getter;
import lombok.NoArgsConstructor;

@Embeddable
@Getter
@NoArgsConstructor
@AllArgsConstructor
@EqualsAndHashCode
public class UserPageId implements Serializable {

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "page_id")
    private Long pageId;
}

