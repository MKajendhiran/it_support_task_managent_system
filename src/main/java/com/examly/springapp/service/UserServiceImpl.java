package com.examly.springapp.service;

import java.util.ArrayList;
import java.util.List;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import com.examly.springapp.model.User;
import com.examly.springapp.repository.UserRepository;

@Service
public class UserServiceImpl implements UserService {

    @Autowired
    private UserRepository userRepository;
    
    private List<User> users = new ArrayList<>();
    private Long counter = 1L;

    @Override
    public User addUser(User user) {
        user.setId(counter++);
        users.add(user);
        return user;
    }
    
    @Override
    public List<User> getUsersByRole(String role) {
        List<User> result = new ArrayList<>();
        for (User u : users) {
            if (u.getRole() != null && u.getRole().equals(role)) {
                result.add(u);
            }
        }
        return result;
    }

    @Override
    public List<User> getAllUsers() {
        return users;
    }

    @Override
    public User getUserById(Long id) {
        return users.stream()
            .filter(u -> u.getId().equals(id))
            .findFirst()
            .orElse(null);
    }

    @Override
    public User updateUser(Long id, User updated) {
        User u = getUserById(id);
        if (u != null) {
            u.setName(updated.getName());
            u.setEmail(updated.getEmail());
            u.setRole(updated.getRole());
        }
        return u;
    }

    @Override
    public void deleteUser(Long id) {
        users.removeIf(u -> u.getId().equals(id));
    }
}