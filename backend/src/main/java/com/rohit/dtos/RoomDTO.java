package com.rohit.dtos;

import com.rohit.entities.Room;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@NoArgsConstructor
public class RoomDTO {

    private long id;
    private String roomNumber;
    private String roomType;
    private Double price;
    private Integer capacity;
    private Boolean availability;
    private Long hotelId;
    private String hotelName;

    public RoomDTO(Room room) {
        this.id = room.getId();
        this.roomNumber = room.getRoomNumber();
        this.roomType = room.getRoomType();
        this.price = room.getPrice();
        this.capacity = room.getCapacity();
        this.availability = room.getAvailability();

        if (room.getHotel() != null) {
            this.hotelId = room.getHotel().getId();
            this.hotelName = room.getHotel().getName();
        }
    }
}
