package com.example.electricity.repository;

import com.example.electricity.model.Device;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface DeviceRepository extends JpaRepository<Device, Long> {
    List<Device> findAllByOrderByNameAsc();

    List<Device> findByRoomId(Long roomId);
}
