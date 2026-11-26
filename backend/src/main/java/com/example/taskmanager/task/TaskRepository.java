package com.example.taskmanager.task;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
public interface TaskRepository extends JpaRepository<Task,Long> {
  List<Task> findAllByOwnerEmailOrderByCreatedAtDesc(String email);
  List<Task> findAllByOwnerEmailAndStatusOrderByCreatedAtDesc(String email,TaskStatus status);
}
