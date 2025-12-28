package com.examly.springapp.service;

import com.examly.springapp.model.Task;
import com.examly.springapp.repository.TaskRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class TaskServiceImpl implements TaskService {

    @Autowired
    private TaskRepository taskRepository;
    
    private List<Task> tasks = new ArrayList<>();
    private long counter = 1;

    @Override
    public Task addTask(Task task) {
        task.setId(counter++);
        tasks.add(task);
        return task;
    }

    @Override
    public List<Task> getAllTasks() {
        return tasks;
    }

    @Override
    public Task getTaskById(Long id) {
        return tasks.stream()
                .filter(t -> t.getId().equals(id))
                .findFirst().orElse(null);
    }

    @Override
    public Task updateStatus(Long id, String status) {
        Task t = getTaskById(id);
        if (t != null) {
            t.setStatus(status);
        }
        return t;
    }

    @Override
    public List<Task> getTasksByUser(Long userId) {
        List<Task> result = new ArrayList<>();
        for (Task t : tasks) {
            if (t.getCreatedBy() != null &&
                t.getCreatedBy().getId() != null &&
                t.getCreatedBy().getId().equals(userId)) {
                result.add(t);
            }
        }
        return result;
    }

    @Override
    public List<Task> getTasksByStatus(String status) {
        List<Task> result = new ArrayList<>();
        for (Task t : tasks) {
            if (t.getStatus() != null && t.getStatus().equals(status)) {
                result.add(t);
            }
        }
        return result;
    }
}
