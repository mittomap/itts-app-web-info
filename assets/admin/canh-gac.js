/* Canh màn trắng của Quản trị web (build.js chép thẳng vào HTML, chạy trước mọi mã khác, không phụ thuộc file nào).
   - Ghi lại lỗi JS và file tải hỏng đầu tiên.
   - Mỗi giây xem khung #admin: trắng (không có chữ) 3 giây, màn đăng nhập mà không thấy nút Đăng nhập 3 giây, hoặc đứng ở
     "Đang mở" quá 25 giây (máy chủ khởi động lạnh mất tới 20 giây), thì hiện hộp nổi có lý do, nút Tải lại và nút Xóa dữ liệu cũ
     của trang trên máy (giữ bản nháp và phần sửa dở) rồi mở lại. Trang hiện lại bình thường thì hộp tự ẩn.
   - Lỗi lúc khởi động mà trang vẫn trắng hoặc đứng ở màn chờ: tự xóa dữ liệu cũ và tải lại MỘT lần
     (chỉ khi ghi được cờ vào sessionStorage, để không tải lại mãi). */
(function () {
  var err = '', early = false, blank = 0, wait = 0, nobtn = 0, box = null, KEEP = { 'itts-web-admin-draft': 1, 'itts-web-unsaved': 1 }, FLAG = 'itts-web-autofix';
  function clean() { try { Object.keys(localStorage).forEach(function (k) { if (/^itts-web-/.test(k) && !KEEP[k]) localStorage.removeItem(k); }); } catch (e) { /* riêng tư */ } }
  window.addEventListener('error', function (e) {
    var t = e.target, src = t && (t.src || t.href);
    var m = src && t !== window ? 'Không tải được ' + String(src).split('/').pop() : (e.message || 'Lỗi không rõ') + (e.filename ? ' (' + String(e.filename).split('/').pop().split('?')[0] + ':' + e.lineno + ')' : '');
    /* Chỉ tính lỗi của chính trang (bỏ qua phông chữ, tiện ích trình duyệt, mã quảng cáo) */
    var own = src && t !== window ? t.tagName === 'SCRIPT' && String(src).indexOf(location.host) >= 0 : !e.filename || String(e.filename).indexOf(location.host) >= 0;
    if (!own) return;
    if (!err) err = m;
    /* Lỗi lúc khởi động (trong 4 giây đầu): xóa dữ liệu cũ, tải lại ngay một lần */
    if (performance.now() < 4000) early = true;
  }, true);
  /* Tự sửa một lần: chỉ khi lỗi lúc khởi động VÀ trang thật sự hỏng; cờ không ghi được thì thôi */
  function autofix() {
    try { if (sessionStorage.getItem(FLAG)) return false; sessionStorage.setItem(FLAG, '1'); if (sessionStorage.getItem(FLAG) !== '1') return false; } catch (x) { return false; }
    clean(); location.reload(); return true;
  }
  function show(why) {
    if (!box) {
      box = document.createElement('div');
      box.setAttribute('role', 'alert');
      box.style.cssText = 'position:fixed;left:50%;top:40%;transform:translate(-50%,-50%);z-index:9999;max-width:420px;width:calc(100% - 32px);background:#fff;border-radius:16px;box-shadow:0 12px 40px rgba(0,0,0,.18);padding:20px;font:15px/1.5 Plus Jakarta Sans,system-ui,sans-serif;color:#111';
      box.innerHTML = '<b style="font-size:17px">Trang quản trị chưa hiện được</b><p class="w" style="margin:8px 0;color:#555"></p><p class="e" style="margin:0 0 12px;color:#777;font-size:13px;word-break:break-word"></p>' +
        '<button type="button" data-r="1" style="width:100%;height:44px;border:0;border-radius:10px;background:#E31B23;color:#fff;font:600 15px Plus Jakarta Sans,system-ui,sans-serif;margin-bottom:8px;cursor:pointer">Xóa dữ liệu cũ trên máy rồi mở lại</button>' +
        '<button type="button" data-r="0" style="width:100%;height:44px;border:1px solid #ddd;border-radius:10px;background:#fff;font:600 15px Plus Jakarta Sans,system-ui,sans-serif;cursor:pointer">Tải lại trang</button>' +
        '<p style="margin:10px 0 0;color:#777;font-size:13px">Bản nháp chưa lưu vẫn được giữ. Vẫn lỗi thì chụp màn này gửi kỹ thuật.</p>';
      box.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; if (b.getAttribute('data-r') === '1') clean(); try { sessionStorage.removeItem(FLAG); } catch (x) { /* */ } location.replace(location.pathname.replace(/[/]?$/, '/') + location.search + location.hash); });
      document.body.appendChild(box);
    }
    box.querySelector('.w').textContent = why; box.querySelector('.e').textContent = err; box.style.display = '';
  }
  setInterval(function () {
    var a = document.getElementById('admin'); if (!a) return;
    var t = (a.innerText || '').trim();
    blank = t.length < 3 ? blank + 1 : 0;
    wait = /^Đang mở trang quản trị|^Máy chủ đang khởi động/.test(t) ? wait + 1 : 0;
    /* Màn đăng nhập mà nút Đăng nhập bị ẩn (tiện ích chặn quảng cáo, CSS hỏng) */
    var u = document.getElementById('au-u'), btn = u && u.form && u.form.querySelector('button[type=submit]');
    nobtn = u && u.offsetParent && !(btn && btn.offsetParent) ? nobtn + 1 : 0;
    if (early && (blank >= 2 || wait >= 2 || nobtn >= 2) && autofix()) return;
    if (blank >= 3) show('Trang đang trắng.');
    else if (nobtn >= 3) show('Không thấy nút Đăng nhập. Máy có tiện ích chặn quảng cáo thì thử tắt nó cho trang này.');
    else if (wait >= 25) show('Trang chờ quá lâu.');
    else if (box) box.style.display = 'none';
  }, 1000);
})();
