package com.personalos.planner.model;

import com.personalos.common.model.PlanItemType;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.EnumType;
import jakarta.persistence.Enumerated;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.Table;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.Setter;

import java.util.Objects;
import java.util.UUID;

@Entity
@Table(name = "day_template_items")
@Getter
@Setter
@NoArgsConstructor
public class DayTemplateItemEntity {

    @Id
    @Column(name = "id", nullable = false, updatable = false)
    private UUID id;

    @ManyToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "template_id", nullable = false)
    private DayTemplateEntity template;

    @Column(name = "title", nullable = false, length = 200)
    private String title;

    @Enumerated(EnumType.STRING)
    @Column(name = "type", nullable = false, length = 16)
    private PlanItemType type;

    @Column(name = "start_time", nullable = false, length = 5)
    private String startTime;

    @Column(name = "duration_seconds", nullable = false)
    private int durationSeconds;

    @Column(name = "detail", length = 255)
    private String detail;

    @Column(name = "sort_order", nullable = false)
    private int sortOrder;

    public DayTemplateItemEntity(
            UUID id,
            String title,
            PlanItemType type,
            String startTime,
            int durationSeconds,
            String detail,
            int sortOrder
    ) {
        this.id = Objects.requireNonNull(id, "id must not be null");
        this.title = Objects.requireNonNull(title, "title must not be null");
        this.type = Objects.requireNonNull(type, "type must not be null");
        this.startTime = Objects.requireNonNull(startTime, "startTime must not be null");
        this.durationSeconds = durationSeconds;
        this.detail = detail;
        this.sortOrder = sortOrder;
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) {
            return true;
        }
        if (!(o instanceof DayTemplateItemEntity other)) {
            return false;
        }
        return id != null && id.equals(other.id);
    }

    @Override
    public int hashCode() {
        return Objects.hashCode(id);
    }

    @Override
    public String toString() {
        return "DayTemplateItemEntity{id=" + id + ", startTime='" + startTime + "'}";
    }
}
