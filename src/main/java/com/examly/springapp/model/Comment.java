package com.examly.springapp.model;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;

@Entity
public class Comment {
    @Id
    private Long id;
    
    public Long getId() { return id; }
    public void setId(Long id) { this.id = id; }
}
