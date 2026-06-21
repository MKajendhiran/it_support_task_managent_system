package com.examly.springapp.service;

import com.examly.springapp.model.TaskAssignment;
import com.examly.springapp.repository.TaskAssignmentRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import java.util.ArrayList;
import java.util.List;

@Service
public class TaskAssignmentServiceImpl implements TaskAssignmentService {

    @Autowired
    private TaskAssignmentRepository taskAssignmentRepository;
    
    private List<TaskAssignment> assignments = new ArrayList<>();

    @Override
    public List<TaskAssignment> getAssignmentsByUser(Long userId) {
        List<TaskAssignment> result = new ArrayList<>();
        for (TaskAssignment a : assignments) {
            if (a.getUser() != null &&
                a.getUser().getId() != null &&
                a.getUser().getId().equals(userId)) {
                result.add(a);
            }
        }
        return result;
    }
}
