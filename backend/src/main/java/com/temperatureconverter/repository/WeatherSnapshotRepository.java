package com.temperatureconverter.repository;

import com.temperatureconverter.entity.WeatherSnapshot;
import java.util.List;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;

public interface WeatherSnapshotRepository extends JpaRepository<WeatherSnapshot, Long> {
    List<WeatherSnapshot> findByUseripOrderByCreatedAtDesc(String userIp, Pageable pageable);
}
