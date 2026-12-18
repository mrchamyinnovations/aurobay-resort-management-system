document.addEventListener("DOMContentLoaded", function () {

    // 1. Select all room cards
    const rooms = document.querySelectorAll(".room-card");

    // 2. Allowed room statuses
    const statuses = [
        "available",
        "occupied",
        "cleaning",
        "maintenance"
    ];

    // 3. Load saved room statuses
    let savedRooms = {};

    try {
        savedRooms = JSON.parse(
            localStorage.getItem("abrmsRoomStatuses")
        ) || {};
    } catch (error) {
        savedRooms = {};
    }

    // 4. Update dashboard summary
        function updateSummary() {
        document.getElementById("totalRooms").textContent = rooms.length;

        // Calculate Deluxe and Villa room counts
        const deluxeCount = document.querySelectorAll(
        '.room-card[data-room-type="deluxe"]'
        ).length;

        const villaCount = document.querySelectorAll(
        '.room-card[data-room-type="villa"]'
        ).length;

        // Display room type counts
        document.getElementById("deluxeRooms").textContent = deluxeCount;
        document.getElementById("villaRooms").textContent = villaCount;

        const counts = {
        
            available: 0,
            occupied: 0,
            cleaning: 0,
            maintenance: 0
        };

        rooms.forEach(room => {
            counts[room.dataset.status]++;
        });

        document.getElementById("availableRooms").textContent = counts.available;
        document.getElementById("occupiedRooms").textContent = counts.occupied;
        document.getElementById("cleaningRooms").textContent = counts.cleaning;
        document.getElementById("maintenanceRooms").textContent = counts.maintenance;
    // Calculate available Deluxe rooms
        const availableDeluxe = document.querySelectorAll(
        '.room-card[data-room-type="deluxe"][data-status="available"]'
        ).length;

    // Calculate available Villa rooms
        const availableVilla = document.querySelectorAll(
        '.room-card[data-room-type="villa"][data-status="available"]'
        ).length;

        // Display available room counts
        document.getElementById("availableDeluxe").textContent = availableDeluxe;
        document.getElementById("availableVilla").textContent = availableVilla;
    }

    // 5. Update individual room status
    function updateRoom(room, status) {

        if (!statuses.includes(status)) return;

        room.dataset.status = status;

        room.classList.remove(...statuses);
        room.classList.add(status);

        const badge = room.querySelector(".status-badge");

        badge.classList.remove(
            "status-available",
            "status-occupied",
            "status-cleaning",
            "status-maintenance"
        );

        badge.classList.add("status-" + status);
        badge.textContent = status.toUpperCase();
        // Keep room status dropdown synchronized
        const statusSelect = room.querySelector(".room-status-select");
        if (statusSelect) {
        statusSelect.value = status;
        }

        const roomName = room.querySelector("h3").textContent;

        savedRooms[roomName] = status;

        localStorage.setItem(
            "abrmsRoomStatuses",
            JSON.stringify(savedRooms)
        );

        updateSummary();
    }

    // 6. Initialize all room cards
    rooms.forEach(room => {

        const roomName = room.querySelector("h3").textContent;

        const initialStatus =
            savedRooms[roomName] ||
            statuses.find(status => room.classList.contains(status)) ||
            "available";

        const select = room.querySelector(".room-status-select");

        select.value = initialStatus;

        updateRoom(room, initialStatus);

        select.addEventListener("change", function () {
            updateRoom(room, this.value);
        });

    });

    // 7. Room Search Functionality

   
// 7. Room Type Filter and Search

const roomSearch = document.getElementById("roomSearch");
const roomTypeFilter = document.getElementById("roomTypeFilter");

function filterRooms() {

    const searchText = roomSearch.value.trim().toLowerCase();
    const selectedType = roomTypeFilter.value;

    rooms.forEach(room => {

        const roomName = room.querySelector("h3")
            .textContent.toLowerCase();

        const roomType = room.dataset.roomType;

        const matchesSearch = roomName.includes(searchText);

        const matchesType =
            selectedType === "all" ||
            roomType === selectedType;

        if (matchesSearch && matchesType) {
            room.style.display = "";
        } else {
            room.style.display = "none";
        }

    });

}

// Search by room number
roomSearch.addEventListener("input", filterRooms);

// Filter by room type
roomTypeFilter.addEventListener("change", filterRooms);



    // 8. Booking Management - Save and Display Bookings

    const bookingForm = document.getElementById("bookingForm");
    const bookingTableBody = document.getElementById("bookingTableBody");
    // Booking Search Input
    const bookingSearch = document.getElementById("bookingSearch");
    const bookingFormTitle = document.getElementById("bookingFormTitle");
    const saveBookingButton = document.getElementById("saveBooking");
    const cancelEditButton = document.getElementById("cancelEdit");

// Store the booking currently being edited
let editingBookingId = null;

    // Load previously saved bookings
    let bookings = [];

    try {
        bookings = JSON.parse(
            localStorage.getItem("abrmsBookings")
        ) || [];

        if (!Array.isArray(bookings)) {
            bookings = [];
        }

    } catch (error) {
        bookings = [];
    }
    // Generate unique Booking ID
    function generateBookingId() {
        let bookingId;
        do{
            bookingId = "ABR-"+Date.now()+ "-" +Math.floor(Math.random()*10000);
        }while(bookings.some(booking=>booking.bookingId===bookingId));
            return bookingId;
        }
    
// ======================================
// HOUSEKEEPING MANAGEMENT
// ======================================
// Select housekeeping table
const housekeepingTableBody  = document.getElementById("housekeepingTableBody");
// Load saved housekeeping tasks
let housekeepingTasks = [];
try {
    housekeepingTasks = JSON.parse(localStorage.getItem("abrmsHousekeepingTasks")) || [];
if(!Array.isArray(housekeepingTasks)){
    housekeepingTasks = [];
}
} catch (error) {
    housekeepingTasks = [];
}
// Save housekeeping tasks
function saveHousekeepingTasks(){
    localStorage.setItem("abrmsHousekeepingTasks",JSON.stringify(housekeepingTasks));
}

// Update housekeeping dashboard
function updateHousekeepingSummary(){
    const pending  = housekeepingTasks.filter(task =>task.status === "Pending").length;
    const inProgress = housekeepingTasks.filter(task => task.status === "In Progress").length;
    const completed = housekeepingTasks.filter(task => task.status === "Completed").length;

    document.getElementById("pendingTasks").textContent = pending;
    document.getElementById("inProgressTasks").textContent = inProgress;
    document.getElementById("completedTasks").textContent = completed;
}

// Automatically create housekeeping task
function createHousekeepingTask(roomName){
        // Prevent duplicate active cleaning tasks
        const existingTask  = housekeepingTasks.some(task =>{
            return (
                task.room === roomName && (task.status === "Pending" || task.status ==="In Progress")
            );

        });
        if(existingTask) return;
        const newTask = {
            taskId: Date.now(),
            room: roomName,
            task:"Room Cleaning",
            assignedStaff:"Unassigned",
            status:"Pending",
            createdAt: new Date().toLocaleString()
        };
 housekeepingTasks.push(newTask);

    saveHousekeepingTasks();

    displayHousekeepingTasks();

    alert("Housekeeping task created for " + roomName);

}


// Display housekeeping records
function displayHousekeepingTasks() {

    housekeepingTableBody.innerHTML = "";

    if (housekeepingTasks.length === 0) {

        const row = document.createElement("tr");

        const cell = document.createElement("td");

        cell.colSpan = 5;

        cell.textContent = "No housekeeping tasks available";

        row.appendChild(cell);

        housekeepingTableBody.appendChild(row);

        updateHousekeepingSummary();

        return;
    }

    housekeepingTasks.forEach(task => {

        const row = document.createElement("tr");

        // Room
        const roomCell = document.createElement("td");
        roomCell.textContent = task.room;

        // Task
        const taskCell = document.createElement("td");
        taskCell.textContent = task.task;

        // Assigned Staff
        const staffCell = document.createElement("td");
        staffCell.textContent = task.assignedStaff;

        // Status
        const statusCell = document.createElement("td");
        statusCell.textContent = task.status;

        // Action
        const actionCell = document.createElement("td");

        // Assign Staff Button
        if (task.status !== "Completed") {

            const assignButton = document.createElement("button");

            assignButton.textContent = "Assign Staff";
            assignButton.type = "button";

            assignButton.addEventListener("click", function () {

                const staffName = prompt(
                    "Enter housekeeping staff name:"
                );

                if (!staffName || !staffName.trim()) return;

                task.assignedStaff = staffName.trim();

                saveHousekeepingTasks();

                displayHousekeepingTasks();

            });

            actionCell.appendChild(assignButton);

        }

        // Start Cleaning Button
        if (task.status === "Pending") {

            const startButton = document.createElement("button");

            startButton.textContent = "Start Cleaning";
            startButton.type = "button";

            startButton.addEventListener("click", function () {

                if (task.assignedStaff === "Unassigned") {

                    alert("Please assign housekeeping staff first!");

                    return;
                }

                task.status = "In Progress";

                saveHousekeepingTasks();

                displayHousekeepingTasks();

            });

            actionCell.appendChild(startButton);

        }

        // Complete Cleaning Button
        if (task.status === "In Progress") {

            const completeButton = document.createElement("button");

            completeButton.textContent = "Complete Cleaning";
            completeButton.type = "button";

            completeButton.addEventListener("click", function () {

                const confirmComplete = confirm(
                    "Confirm cleaning completed for " + task.room + "?"
                );

                if (!confirmComplete) return;

                task.status = "Completed";

                // Find corresponding room
                const roomCard = Array.from(rooms).find(room => {

                    return room.querySelector("h3").textContent.trim()
                        === task.room;

                });

                // Make room available
                if (roomCard) {

                    updateRoom(roomCard, "available");

                }

                saveHousekeepingTasks();

                displayHousekeepingTasks();

                alert(task.room + " is now Available!");

            });

            actionCell.appendChild(completeButton);

        }

        // Append columns
        row.appendChild(roomCell);
        row.appendChild(taskCell);
        row.appendChild(staffCell);
        row.appendChild(statusCell);
        row.appendChild(actionCell);

        housekeepingTableBody.appendChild(row);

    });

    updateHousekeepingSummary();

}
// Add ID and status to existing bookings
const usedBookingIds = new Set();
bookings.forEach(booking => {
    // Generate a new ID if missing or duplicated
    if (!booking.bookingId || usedBookingIds.has(booking.bookingId) 
    ){
        booking.bookingId = generateBookingId();
    }    
        // Ensure the generated ID is unique
        while(usedBookingIds.has(booking.bookingId)){
            booking.bookingId = generateBookingId();
        }
        // Remember this ID
        usedBookingIds.add(booking.bookingId);

        // Add default status if missing
        if(!booking.status){
            booking.status = "Confirmed";
        }
    });
    // Save updated bookings
        localStorage.setItem("abrmsBookings",JSON.stringify(bookings));

    // Display booking records
    function displayBookings() {

        bookingTableBody.innerHTML = "";
        // Get search text
        const searchText = bookingSearch.value
        .trim()
        .toLowerCase();
    // Filter booking records
    const filteredBookings = bookings.filter(booking => {

    return (
        String(booking.bookingId || "").toLowerCase().includes(searchText) ||

        String(booking.guestName || "").toLowerCase().includes(searchText) ||

        String(booking.guestPhone || "").includes(searchText)
    );

    });

        if (bookings.length === 0 || filteredBookings.length === 0) {

            const row = document.createElement("tr");
            const cell = document.createElement("td");

            cell.colSpan = 10;
            cell.textContent = bookings.length === 0
            ? "No bookings available"
            : "No matching bookings found";

            row.appendChild(cell);
            bookingTableBody.appendChild(row);

            return;
        }

            filteredBookings.forEach(booking =>{
            const index = bookings.findIndex(
            item => item.bookingId === booking.bookingId);

            const row = document.createElement("tr");

            const values = [
                booking.bookingId,
                booking.guestName,
                booking.guestPhone,
                booking.bookingRoom,
                booking.checkIn,
                booking.checkOut,
                booking.guestCount,
                booking.bookingSource,
                booking.status

            ];

            values.forEach(value => {

                const cell = document.createElement("td");
                cell.textContent = value;

                row.appendChild(cell);

            });


// Create Action buttons
const actionCell = document.createElement("td");

// EDIT BUTTON
const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.type = "button";
editButton.disabled =
    booking.status === "Cancelled" ||
    booking.status === "Checked-in" ||
    booking.status === "Checked-out";

editButton.addEventListener("click", function () {

    // Store selected booking ID
    editingBookingId = booking.bookingId;

    // Load existing booking details into form
    document.getElementById("guestName").value = booking.guestName;
    document.getElementById("guestPhone").value = booking.guestPhone;
    document.getElementById("bookingRoom").value = booking.bookingRoom;
    document.getElementById("checkIn").value = booking.checkIn;
    document.getElementById("checkOut").value = booking.checkOut;
    document.getElementById("guestCount").value = booking.guestCount;
    document.getElementById("bookingSource").value = booking.bookingSource;

    // Change form title and button text
    bookingFormTitle.textContent = "Edit Booking";
    saveBookingButton.textContent = "Update Booking";

    // Show Cancel Edit button
    cancelEditButton.style.display = "inline-block";

    // Scroll to booking form
    bookingForm.scrollIntoView({
        behavior: "smooth",
        block: "center"
    });

});

// CANCEL BUTTON
const cancelButton = document.createElement("button");
cancelButton.type = "button";

if (booking.status === "Cancelled") {

    cancelButton.textContent = "Cancelled";
    cancelButton.disabled = true;

} else {

    cancelButton.textContent = "Cancel";

    cancelButton.addEventListener("click", function () {

        const confirmCancel = confirm(
            "Are you sure you want to cancel this booking?"
        );

        if (confirmCancel) {
            bookings[index].status = "Cancelled";
            localStorage.setItem("abrmsBookings",JSON.stringify(bookings));
            displayBookings();
            alert("Booking cancelled successfully!");
        }
    });
}

// Add both buttons to action cell
actionCell.appendChild(editButton);
actionCell.appendChild(cancelButton);

// CHECK-IN BUTTON
if (booking.status === "Confirmed") {

    const checkInButton = document.createElement("button");
    checkInButton.textContent = "Check-in";
    checkInButton.type = "button";

    checkInButton.addEventListener("click", function () {

        const confirmCheckIn = confirm("Confirm guest check-in?");

        if (!confirmCheckIn) return;

        
        // Validate check-in date
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        // Get booking dates
        const bookingCheckInDate = new Date(booking.checkIn + "T00:00:00");
        const bookingCheckOutDate = new Date(booking.checkOut + "T00:00:00");

        // Rule 1: Cannot check in before booking date
        if(today < bookingCheckInDate){
            alert("Check-in is available from " +booking.checkIn);
            return;
        }

        // Rule 2: Cannot check in on or after checkout date
        if(today>=bookingCheckOutDate){
            alert("This booking has expired. Check-in is not allowed after the check-out date");
            return;
        }
        // Find the selected room
        const roomCard = Array.from(rooms).find(room => {
            return room.querySelector("h3").textContent.trim()
                === booking.bookingRoom;
        });

        if (!roomCard) {
            alert("Room not found!");
            return;
        }

        // Check room availability
        if (roomCard.dataset.status !== "available") {
            alert("This room is not available for check-in!");
            return;
        }

        // Update room status
        updateRoom(roomCard, "occupied");

        // Update booking status
        bookings[index].status = "Checked-in";

        // Save booking
        localStorage.setItem(
            "abrmsBookings",
            JSON.stringify(bookings)
        );

        alert("Guest checked-in successfully!");

        displayBookings();
    });

    actionCell.appendChild(checkInButton);
}
// CHECK-OUT BUTTON
    if (booking.status === "Checked-in") {    
        const checkOutButton = document.createElement("button");
        checkOutButton.textContent = "Check-out";
        checkOutButton.type = "button";

        checkOutButton.addEventListener("click", function () {

            const confirmCheckOut = confirm("Are you sure you want to check-out this guest?");
            if (!confirmCheckOut) return;

            // 1. Find guest room
            const roomCard = Array.from(rooms).find(room => {
                return room.querySelector("h3").textContent.trim()
                    === booking.bookingRoom;
        });

            if (!roomCard) {
                alert("Room not found!");
                return;
            }

            // 2. Record actual check-out date and time
            const actualCheckOut = new Date().toLocaleString();
            // 3. Update booking status
            bookings[index].status = "Checked-out";
            bookings[index].actualCheckOut = actualCheckOut;
            // 4. Save booking information
            try{
                localStorage.setItem("abrmsBookings",JSON.stringify(bookings));
            }catch(error){
            alert("Unable to save check-out details!");
            return;
            }
            // 5. Update room status to cleaning
            updateRoom(roomCard, "cleaning");
            // 6. Automatically create housekeeping task
            createHousekeepingTask(booking.bookingRoom);
            // 6. Success message
            alert("Guest checked-out successfully!\n" + "Room: " + booking.bookingRoom + "\nTime: " + actualCheckOut);
            // 7. Refresh booking records
            displayBookings();
            // Display saved housekeeping records
            displayHousekeepingTasks();
   });
           actionCell.appendChild(checkOutButton);
}
row.appendChild(actionCell);
bookingTableBody.appendChild(row);
}); // End bookings.forEach()

    } // End displayBookings()

    // Save booking when the form is submitted
    bookingForm.addEventListener("submit", function(event) {

        event.preventDefault();

        // Get guest details
        const guestName = document.getElementById("guestName").value.trim();
        const guestPhone = document.getElementById("guestPhone").value.trim();
        const bookingRoom = document.getElementById("bookingRoom").value;
        const checkIn = document.getElementById("checkIn").value;
        const checkOut = document.getElementById("checkOut").value;
        const guestCount = document.getElementById("guestCount").value;
        const bookingSource = document.getElementById("bookingSource").value;

        // Validate dates
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const checkInDate = new Date(checkIn + "T00:00:00");
        const checkOutDate = new Date(checkOut + "T00:00:00");

        if (!checkIn || !checkOut) {
            alert("Please select check-in and check-out dates.");
            return;
        }

        if (checkInDate < today) {
            alert("Check-in date cannot be in the past.");
            return;
        }

        if (checkOutDate <= checkInDate) {
            alert("Check-out date must be after check-in date.");
            return;
        }


// Check whether the selected room is already booked
const isRoomBooked = bookings.some(booking => {

    return (
        booking.status !== "Cancelled" &&

        // Ignore the booking currently being edited
        booking.bookingId !== editingBookingId &&

        booking.bookingRoom === bookingRoom &&

        checkIn < booking.checkOut &&
        checkOut > booking.checkIn
    );

});

// Reject overlapping booking
if (isRoomBooked) {
    alert("This room is already booked for the selected dates. Please choose another date or room.");
    return;
}


// Create booking data
const bookingData = {
    guestName: guestName,
    guestPhone: guestPhone,
    bookingRoom: bookingRoom,
    checkIn: checkIn,
    checkOut: checkOut,
    guestCount: guestCount,
    bookingSource: bookingSource
};

// Save or Update Booking
try {
if (editingBookingId !== null) {

    const bookingIndex = bookings.findIndex(
        booking => booking.bookingId === editingBookingId
    );

    if (bookingIndex === -1) {
        alert("Booking not found. Please refresh the page.");
        return;
    }

    // Update existing booking
    bookings[bookingIndex] = {
        ...bookings[bookingIndex],
        ...bookingData
    };

} else {

    // Create new booking
    const newBooking = {
        bookingId: generateBookingId(),
        ...bookingData,
        status: "Confirmed"
    };

    bookings.push(newBooking);
}

    // Save to LocalStorage
    localStorage.setItem(
        "abrmsBookings",
        JSON.stringify(bookings)
    );

} catch (error) {

    alert("Unable to save booking. Please try again.");
    return;
}

// Reset editing mode
const wasEditing = editingBookingId !== null;

editingBookingId = null;

// Reset form
bookingForm.reset();

bookingFormTitle.textContent = "New Guest Booking";
saveBookingButton.textContent = "Save Booking";
cancelEditButton.style.display = "none";

// Refresh booking table
displayBookings();

// Success message
if (wasEditing) {
    alert("Booking updated successfully!");
} else {
    alert("Guest booking saved successfully!");
}
}); // End bookingForm submit event

cancelEditButton.addEventListener("click", function() {
editingBookingId = null;

    bookingForm.reset();

    bookingFormTitle.textContent = "New Guest Booking";

    saveBookingButton.textContent = "Save Booking";

    cancelEditButton.style.display = "none";

});
// Booking Search Event
bookingSearch.addEventListener("input", function () {
    displayBookings();
});

// Display existing bookings when page loads
displayBookings();

// Display existing housekeeping tasks
displayHousekeepingTasks();

// Initial dashboard calculation
updateSummary();

}); // End DOMContentLoaded