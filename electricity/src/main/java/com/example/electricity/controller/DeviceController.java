package com.example.electricity.controller;

import com.example.electricity.model.Device;
import com.example.electricity.model.Room;
import com.example.electricity.repository.DeviceRepository;
import com.example.electricity.repository.ElectricityRepository;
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
@RequestMapping("/api/devices")
@CrossOrigin
public class DeviceController {

    @Autowired
    private DeviceRepository deviceRepo;

    @Autowired
    private RoomRepository roomRepo;

    @Autowired
    private ElectricityRepository electricityRepo;

    @GetMapping
    public List<Device> getAll() {
        return deviceRepo.findAllByOrderByNameAsc();
    }

    @GetMapping("/{id}")
    public Device getById(@PathVariable Long id) {
        return deviceRepo.findById(id).orElseThrow();
    }

    @PostMapping
    public Device save(@RequestBody DeviceRequest request) {
        Device device = new Device();
        device.setName(request.name());
        device.setApplianceType(request.applianceType());
        device.setActive(request.active() == null || request.active());

        if (request.roomId() != null) {
            Room room = roomRepo.findById(request.roomId()).orElseThrow();
            device.setRoom(room);
        }

        return deviceRepo.save(device);
    }

    @DeleteMapping("/{id}")
    @Transactional
    public void delete(@PathVariable Long id) {
        electricityRepo.deleteByDeviceId(id);
        deviceRepo.deleteById(id);
    }

    public record DeviceRequest(
            String name,
            String applianceType,
            Boolean active,
            Long roomId
    ) {
    }
}
