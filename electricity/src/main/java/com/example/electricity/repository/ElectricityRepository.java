package com.example.electricity.repository;

import com.example.electricity.model.ElectricityData;
import org.springframework.data.jpa.repository.JpaRepository;

import java.time.LocalDateTime;
import java.util.List;

public interface ElectricityRepository extends JpaRepository<ElectricityData, Long> {
    List<ElectricityData> findAllByOrderByTimestampAsc();

    List<ElectricityData> findAllByOrderByTimestampDesc();

    List<ElectricityData> findByTimestampBetweenOrderByTimestampAsc(LocalDateTime start, LocalDateTime end);

    boolean existsByThingSpeakEntryId(Long thingSpeakEntryId);

    void deleteByDeviceId(Long deviceId);
}
