package com.example.magicbug.domain.userpage.repository;

import com.example.magicbug.domain.userpage.entity.UserPage;
import com.example.magicbug.domain.userpage.entity.UserPageId;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserPageRepository extends JpaRepository<UserPage, UserPageId> {

}
