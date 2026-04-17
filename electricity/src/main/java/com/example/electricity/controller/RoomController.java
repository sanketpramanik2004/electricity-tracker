package com.example.electricity.controller;

import com.example.electricity.model.Device;
import com.example.electricity.model.Room;
import com.example.electricity.repository.DeviceRepository;
import com.example.electricity.repository.RoomRepository;
import jakarta.transaction.Transactional;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api/rooms")
@CrossOrigin
public class RoomController {

    @Autowired
    private RoomRepository repo;

    @Autowired
    private DeviceRepository deviceRepo;

    @GetMapping
    public List<Room> getAll() {
        return repo.findAllByOrderByNameAsc();
    }

    @GetMapping("/{id}")
    public Room getById(@PathVariable Long id) {
        return repo.findById(id).orElseThrow();
    }

    @PostMapping
    public Room save(@RequestBody Room room) {
        return repo.save(room);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        List<Device> devices = deviceRepo.findByRoomId(id);
        for (Device device : devices) {
            device.setRoom(null);
        }
        deviceRepo.saveAll(devices);
        repo.deleteById(id);
    }
}
