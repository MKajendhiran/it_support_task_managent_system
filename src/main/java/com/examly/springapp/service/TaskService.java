package com.examly.springapp.service;

import com.examly.springapp.model.Task;
import java.util.List;

public interface TaskService {
    Task addTask(Task task);
    List<Task> getAllTasks();
    Task getTaskById(Long id);
    Task updateStatus(Long id, String newStatus);
    List<Task> getTasksByUser(Long userId);
    List<Task> getTasksByStatus(String status);
}
