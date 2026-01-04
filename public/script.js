// File: script.js
// Mục đích: Xử lý logic Frontend, sử dụng Fetch API cho Đăng nhập/Đăng ký và Hiển thị Menu Động

document.addEventListener('DOMContentLoaded', function () {
    // URL Backend API (GIỮ NGUYÊN)
    const API_URL = 'http://localhost:3000/api';

    // Lấy token và thông tin user từ localStorage 
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user'));

    // --- CẤU HÌNH LIÊN KẾT ĐĂNG NHẬP/ĐĂNG XUẤT (GIỮ NGUYÊN) ---
    const loginLink = document.querySelector('nav a[href="dangnhap.html"]');
    const logoutLink = document.createElement('a');
    logoutLink.href = '#';
    logoutLink.textContent = 'Đăng xuất';

    // Hàm định nghĩa logic gắn sự kiện 'Thêm vào giỏ hàng'
    // Cần định nghĩa ở đây để có thể gọi lại sau khi tải Menu động
    function attachAddToCartEvents() {
        document.querySelectorAll('.item button.add-to-cart').forEach(button => {
            // Kiểm tra tránh gắn sự kiện lặp nếu nút là tĩnh
            if (button.dataset.listenerAttached) return;

            button.addEventListener('click', function () {
                if (!localStorage.getItem('isLoggedIn')) {
                    alert("Bạn cần đăng nhập để thêm vào giỏ hàng!");
                    window.location.href = "dangnhap.html";
                } else {
                    const name = this.dataset.name;
                    // Chuyển đổi giá sang số nguyên để tính toán
                    const price = parseInt(this.dataset.price);
                    const quantity = 1;
                    let cart = JSON.parse(localStorage.getItem('cart')) || [];
                    const existingItem = cart.find(item => item.name === name);

                    if (existingItem) {
                        existingItem.quantity += 1;
                    } else {
                        cart.push({ name, price, quantity });
                    }

                    localStorage.setItem('cart', JSON.stringify(cart));
                    alert("Đã thêm " + name + " vào giỏ hàng!");
                }
            });
            // Đánh dấu đã gắn sự kiện (tránh gắn lặp)
            button.dataset.listenerAttached = 'true';
        });
    }

    // =================================================================
    // 1 & 2. XỬ LÝ ĐĂNG KÝ & ĐĂNG NHẬP (GIỮ NGUYÊN)
    // =================================================================
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async function (event) {
            event.preventDefault();

            const formData = new FormData(registerForm);
            const data = {
                fullname: formData.get('fullname'),
                phone: formData.get('phone'),
                password: formData.get('passwd'),
                repassword: formData.get('repasswd'),
                address: formData.get('address')
            };

            if (data.password !== data.repassword) {
                alert('Mật khẩu nhập lại không khớp!');
                return;
            }

            try {
                const response = await fetch(`${API_URL}/register`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify(data)
                });

                const result = await response.json();

                if (response.ok) {
                    alert('Đăng ký thành công! Vui lòng đăng nhập.');
                    window.location.href = 'dangnhap.html';
                } else if (response.status === 409) {
                    alert('Lỗi: Số điện thoại này đã được đăng ký.');
                } else {
                    alert('Lỗi đăng ký: ' + (result.message || "Không xác định"));
                }

            } catch (error) {
                console.error('Lỗi kết nối Server:', error);
                alert('Không thể kết nối đến máy chủ Backend.');
            }
        });
    }

    z

    // =================================================================
    // 3. XỬ LÝ HIỂN THỊ MENU ĐỘNG (DÙNG API /api/products) ⬅️ LOGIC MỚI
    // =================================================================

    const menuContainer = document.getElementById('menu-container');

    if (menuContainer) {
        async function fetchAndRenderMenu() {
            try {
                const response = await fetch(`${API_URL}/products`); // Gọi API Products
                const products = await response.json();

                if (!response.ok) {
                    throw new Error(products.message || 'Lỗi khi tải Menu');
                }

                menuContainer.innerHTML = ''; // Xóa nội dung tĩnh cũ 

                products.forEach(product => {
                    // Tạo cấu trúc HTML cho một món ăn
                    const itemDiv = document.createElement('div');
                    itemDiv.classList.add('item');

                    const img = document.createElement('img');
                    img.src = product.image_url;
                    img.alt = product.name;
                    img.style.cssText = "width: 200px; height: 200px; object-fit: cover;";
                    itemDiv.appendChild(img);

                    const h3 = document.createElement('h3');
                    h3.textContent = product.name;
                    itemDiv.appendChild(h3);

                    const priceP = document.createElement('p');
                    // Hiển thị giá và format VND
                    priceP.innerHTML = `Giá: <b>${Number(product.price).toLocaleString('vi-VN')} VND</b>`;
                    itemDiv.appendChild(priceP);

                    const descP = document.createElement('p');
                    descP.textContent = product.description;
                    itemDiv.appendChild(descP);


                    const button = document.createElement('button');
                    button.textContent = 'Thêm vào giỏ';
                    button.classList.add('add-to-cart');
                    button.setAttribute('data-name', product.name);
                    button.setAttribute('data-price', product.price);
                    itemDiv.appendChild(button);

                    menuContainer.appendChild(itemDiv);
                });

                // RẤT QUAN TRỌNG: Gắn lại sự kiện 'Thêm vào giỏ' cho các nút mới
                attachAddToCartEvents();

            } catch (error) {
                console.error("Lỗi khi tải Menu:", error);
                menuContainer.innerHTML = '<p>Không thể tải danh sách món ăn từ Server. Vui lòng kiểm tra Server Backend.</p>';
            }
        }

        fetchAndRenderMenu();
    }


    // =================================================================
    // 4. XỬ LÝ CÁC LOGIC FRONTEND CÒN LẠI 
    // =================================================================

    // Kiểm tra trạng thái đăng nhập và xử lý Đăng xuất (GIỮ NGUYÊN)
    if (localStorage.getItem('isLoggedIn')) {
        if (loginLink) {
            loginLink.replaceWith(logoutLink);
        }

        logoutLink.addEventListener('click', function () {
            localStorage.removeItem('isLoggedIn');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
            localStorage.removeItem('cart');
            window.location.href = 'trangchu.html';
        });
    }

    // Xử lý thêm vào giỏ hàng (Chỉ gắn sự kiện cho các nút tĩnh, nhưng đã được xử lý lại bằng attachAddToCartEvents() ở trên)
    // Để đảm bảo logic Giỏ hàng cũ hoạt động trên trang khác (như trang chủ)
    attachAddToCartEvents();


    // Hiển thị thông tin người dung (GIỮ NGUYÊN)
    if (user) {
        const detailsHeader = document.querySelector('.details h2');
        if (detailsHeader) {
            detailsHeader.textContent = user.fullname || "Người dùng";
        }
        const emailParagraph = document.querySelector('.details p:nth-of-type(1)');
        if (emailParagraph) {
            emailParagraph.textContent = "Email: " + (user.email || "Chưa cập nhật");
        }
        const phoneParagraph = document.querySelector('.details p:nth-of-type(2)');
        if (phoneParagraph) {
            phoneParagraph.textContent = "Số điện thoại: " + user.phone;
        }
        const addressParagraph = document.querySelector('.details p:nth-of-type(3)');
        if (addressParagraph) {
            addressParagraph.textContent = "Địa chỉ: " + (user.address || "Chưa có");
        }
        if (document.getElementById('fullname')) {
            document.getElementById('fullname').value = user.fullname || "";
        }
        if (document.getElementById('email')) {
            document.getElementById('email').value = user.email || "";
        }
        if (document.getElementById('phone')) {
            document.getElementById('phone').value = user.phone;
        }
        if (document.getElementById('address')) {
            document.getElementById('address').value = user.address || "";
        }
    }

    // Cập nhật thông tin người dùng (GIỮ NGUYÊN)
    const editForm = document.querySelector('#edit-form form');
    if (editForm) {
        editForm.addEventListener('submit', function (e) {
            e.preventDefault();
            const updatedUser = {
                ...user,
                fullname: document.getElementById('fullname').value,
                email: document.getElementById('email').value,
                address: document.getElementById('address').value
            };
            localStorage.setItem('user', JSON.stringify(updatedUser));
            alert("Cập nhật thành công!");
            location.reload();
        });
    }

    // Xử lý giỏ hàng và thanh toán (GIỮ NGUYÊN)
    const cartTableBody = document.querySelector('#cart-table tbody');
    const totalSpan = document.getElementById('total');
    const checkoutButton = document.getElementById('checkout-button');

    if (cartTableBody && totalSpan) {
        function displayCart() {
            let cart = JSON.parse(localStorage.getItem('cart')) || [];
            cartTableBody.innerHTML = '';

            if (cart.length === 0) {
                const row = document.createElement('tr');
                row.innerHTML = `<td colspan="4">Giỏ hàng của bạn đang trống.</td>`;
                cartTableBody.appendChild(row);
                totalSpan.textContent = '0 VND';
                if (checkoutButton) checkoutButton.disabled = true;
                return;
            }
            if (checkoutButton) checkoutButton.disabled = false;

            let total = 0;
            cart.forEach((item, index) => {
                const row = document.createElement('tr');
                row.innerHTML = `
                    <td>${item.name}</td>
                    <td>${item.quantity}</td>
                    <td>${item.price * item.quantity} VND</td>
                    <td><button class="remove-btn" data-index="${index}">Xóa</button></td>
                `;
                cartTableBody.appendChild(row);
                total += item.price * item.quantity;
            });

            totalSpan.textContent = `${total} VND`;

            document.querySelectorAll('.remove-btn').forEach(button => {
                button.addEventListener('click', function () {
                    const index = this.dataset.index;
                    cart.splice(index, 1);
                    localStorage.setItem('cart', JSON.stringify(cart));
                    displayCart();
                });
            });
        }
        displayCart();
    }

    if (checkoutButton) {
        checkoutButton.addEventListener('click', function () {
            const cart = JSON.parse(localStorage.getItem('cart')) || [];
            if (cart.length === 0) {
                alert('Giỏ hàng của bạn đang trống.');
                return;
            }
            if (!user || !user.id) {
                alert("Vui lòng đăng nhập lại trước khi thanh toán.");
                window.location.href = 'dangnhap.html';
                return;
            }

            alert('Cảm ơn bạn đã đặt hàng! Đơn hàng của bạn đang được xử lý.');

            const deliverySchedule = cart.map(item => {
                const now = new Date();
                
                // SỬA LỖI GIỜ: Cộng cố định 30 phút (không dùng Random nữa)
                const deliveryTime = new Date(now.getTime() + 30 * 60 * 1000); 

                // SỬA LỖI KHU VỰC: Kiểm tra kỹ user.address có dữ liệu không
                let userAddress = "Chưa cập nhật địa chỉ";
                if (user && user.address && user.address.trim() !== "") {
                    userAddress = user.address;
                }

                return {
                    date: deliveryTime.toLocaleDateString('vi-VN'), // Ngày kiểu Việt Nam
                    time: deliveryTime.toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' }),
                    area: userAddress, // Dùng biến đã xử lý ở trên
                    note: `Giao món: ${item.name} (${item.quantity})`
                };
            });

            localStorage.setItem('schedule', JSON.stringify(deliverySchedule));
            localStorage.removeItem('cart');
            location.reload();
        });
    }

    // Hiển thị lịch trình giao hàng trên trang lịch trình (GIỮ NGUYÊN)
    const scheduleTableBody = document.querySelector('#schedule-table tbody');
    if (scheduleTableBody) {
        const schedule = JSON.parse(localStorage.getItem('schedule')) || [];
        scheduleTableBody.innerHTML = '';

        if (schedule.length === 0) {
            scheduleTableBody.innerHTML = '<tr><td colspan="4">Chưa có lịch trình giao hàng.</td></tr>';
        } else {
            schedule.forEach(entry => {
                const row = document.createElement('tr');
                row.innerHTML = `
        <td>${entry.date}</td>
        <td>${entry.time}</td>
        <td>${entry.area}</td>
        <td>${entry.note}</td>
    `;
                scheduleTableBody.appendChild(row);
            });
        }
    }
});