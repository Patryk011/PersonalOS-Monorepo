package com.personalos.user.service;

import com.personalos.security.AuthenticatedUser;
import com.personalos.user.repository.UserAccountRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.UUID;

@Service
@RequiredArgsConstructor
@Transactional(readOnly = true)
public class UserDetailsServiceImpl implements UserDetailsService {

    private final UserAccountRepository userAccountRepository;

    @Override
    public UserDetails loadUserByUsername(String username) {
        UUID userId;
        try {
            userId = UUID.fromString(username);
        } catch (IllegalArgumentException ex) {
            throw new UsernameNotFoundException("User not found");
        }
        return userAccountRepository.findById(userId)
                .map(user -> new AuthenticatedUser(user.getId(), user.getEmail()))
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }
}
