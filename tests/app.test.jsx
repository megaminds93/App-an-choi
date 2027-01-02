import { beforeEach, describe, expect, it, vi } from 'vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import App from '../src/App';
import RandomPicker from '../src/components/RandomPicker';
import seedPlaces from '../src/data/places.json';
import { isLocalAdminHost } from '../src/services/syncService';

const TOTAL_SEED = seedPlaces.length;

describe('Sổ Tay Quán Ngon App integration', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it('1. Tìm kiếm món và quán không dấu rồi xóa tìm kiếm để khôi phục danh sách quán', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();

    const searchInput = screen.getByPlaceholderText(/Tìm theo tên quán/i);
    await user.type(searchInput, 'matcha');

    expect(screen.getByText('Hiển thị 19 quán')).toBeInTheDocument();
    expect(screen.getByText('Pha Luông — Đặc Sản Trà Ô Long Tây Bắc')).toBeInTheDocument();
    expect(screen.getByText('Là Trà — Trà Shan Tuyết Cổ Thụ Pha Máy')).toBeInTheDocument();
    expect(screen.getByText('LiTi House — Coffee & Tea')).toBeInTheDocument();
    expect(screen.getByText('The An — Tea · Coffee · Seasonal Drinks')).toBeInTheDocument();
    expect(screen.getByText('Khau Mây — Hương trong Nếp Trà')).toBeInTheDocument();
    expect(screen.getByText('CELLO — Trà sữa, Matcha')).toBeInTheDocument();
    expect(screen.getByText('À Lôi Tea & Coffee')).toBeInTheDocument();
    expect(screen.getByText('La Charm')).toBeInTheDocument();
    expect(screen.getByText('Diệp Trà')).toBeInTheDocument();
    expect(screen.getByText('The O — xin chào')).toBeInTheDocument();
    expect(screen.getByText('Aimee — Matcha & Tea')).toBeInTheDocument();
    expect(screen.getByText('DETIÉ The Cottage (Dulands)')).toBeInTheDocument();
    expect(screen.getByText('SUN — Tea · Cafe · Cake · Fast food')).toBeInTheDocument();
    expect(screen.getByText('Hẻmm Tea & Coffee')).toBeInTheDocument();
    expect(screen.getByText('LUSH — Matcha and Teahouse')).toBeInTheDocument();
    expect(screen.getByText('Phê La — Thái Nguyên')).toBeInTheDocument();
    expect(screen.getByText('November — Tea & Dessert')).toBeInTheDocument();
    expect(screen.getByText('Layback — Từ vùng trà đặc sản Thái Nguyên')).toBeInTheDocument();
    expect(screen.getByText('Thái Lab — Trà Thái Nguyên')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect(screen.getByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();

    await user.type(searchInput, 'tra sua trung du');
    expect(screen.getByText('Hiển thị 1 quán')).toBeInTheDocument();
    expect(screen.getByText('Layback — Từ vùng trà đặc sản Thái Nguyên')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Xóa tìm kiếm' }));
    expect(screen.getByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();
  });

  it('2. Mở chi tiết quán và xem chi tiết món kèm ảnh & mô tả trong DishLightboxModal', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Thái Lab — Trà Thái Nguyên')).toBeInTheDocument();
    await user.click(screen.getByText('Thái Lab — Trà Thái Nguyên'));

    const closeDetailBtn = screen.getByRole('button', { name: 'Đóng chi tiết' });
    const detailModal = closeDetailBtn.closest('.bg-white');
    expect(detailModal).not.toBeNull();

    await user.click(within(detailModal).getByText('[Matcha] Matcha kem muối dẻo'));

    const closeDishBtn = screen.getByRole('button', { name: 'Đóng chi tiết món' });
    const lightbox = closeDishBtn.closest('.bg-white');
    expect(lightbox).not.toBeNull();

    const dishImg = within(lightbox).getByRole('img', { name: '[Matcha] Matcha kem muối dẻo' });
    expect(dishImg).toHaveAttribute('src', 'assets/images/dish-tl-1.jpg');
    expect(within(lightbox).getByText('55.000đ')).toBeInTheDocument();
    expect(
      within(lightbox).getByText(
        'Mặn nhẹ, béo ngậy — Matcha đậm vị phủ lớp kem muối dẻo đặc trưng của Thái Lab.'
      )
    ).toBeInTheDocument();
  });

  it('3. Nhẩm tính hóa đơn: Thêm vào nhẩm tính, +, −, và Xóa chọn', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Thái Lab — Trà Thái Nguyên')).toBeInTheDocument();
    await user.click(screen.getByText('Thái Lab — Trà Thái Nguyên'));

    const detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    await user.click(within(detailModal).getByText('[Matcha] Matcha kem muối dẻo'));

    const lightbox = screen.getByRole('button', { name: 'Đóng chi tiết món' }).closest('.bg-white');
    await user.click(within(lightbox).getByRole('button', { name: 'Thêm vào nhẩm tính' }));

    expect(detailModal).toHaveTextContent('Nhẩm tính hóa đơn (1 món)');
    expect(detailModal).toHaveTextContent('55.000đ');

    const dishRow = within(detailModal)
      .getByText('[Matcha] Matcha kem muối dẻo')
      .closest('.px-4.py-3');
    expect(dishRow).not.toBeNull();

    await user.click(within(dishRow).getByRole('button', { name: 'Thêm vào nhẩm tính' }));
    expect(detailModal).toHaveTextContent('Nhẩm tính hóa đơn (2 món)');
    expect(detailModal).toHaveTextContent('110.000đ');

    await user.click(within(dishRow).getByRole('button', { name: 'Giảm số lượng' }));
    expect(detailModal).toHaveTextContent('Nhẩm tính hóa đơn (1 món)');
    expect(detailModal).toHaveTextContent('55.000đ');

    await user.click(within(detailModal).getByRole('button', { name: 'Xóa chọn' }));
    expect(detailModal).toHaveTextContent('Nhẩm tính hóa đơn (0 món)');
    expect(detailModal).toHaveTextContent('0đ');
  });

  it('4. Thêm quán mới, sửa tên quán, rồi xóa quán qua ConfirmModal', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();

    // Thêm quán
    await user.click(screen.getAllByRole('button', { name: /Thêm quán/i })[0]);
    await user.type(screen.getByLabelText(/Tên quán/i), 'Quán Test Mới');
    await user.type(screen.getByLabelText(/Địa chỉ chi tiết/i), '123 Đường Test, Thái Nguyên');
    await user.click(screen.getByRole('button', { name: 'Lưu quán' }));

    expect(screen.getByText(`Hiển thị ${TOTAL_SEED + 1} quán`)).toBeInTheDocument();
    expect(screen.getByText('Quán Test Mới')).toBeInTheDocument();

    // Sửa quán
    await user.click(screen.getByText('Quán Test Mới'));
    let detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    await user.click(within(detailModal).getByRole('button', { name: /Sửa quán/i }));

    const nameInput = screen.getByLabelText(/Tên quán/i);
    await user.clear(nameInput);
    await user.type(nameInput, 'Quán Test Đã Sửa');
    await user.click(screen.getByRole('button', { name: 'Lưu quán' }));

    expect(screen.getByText(`Hiển thị ${TOTAL_SEED + 1} quán`)).toBeInTheDocument();
    expect(screen.getByText('Quán Test Đã Sửa')).toBeInTheDocument();
    expect(screen.queryByText('Quán Test Mới')).not.toBeInTheDocument();

    // Xóa quán
    await user.click(screen.getByText('Quán Test Đã Sửa'));
    detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    await user.click(within(detailModal).getByRole('button', { name: /^Xóa$/i }));

    expect(screen.getByText('Xóa quán "Quán Test Đã Sửa"?')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Xác nhận' }));

    expect(screen.getByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();
    expect(screen.queryByText('Quán Test Đã Sửa')).not.toBeInTheDocument();
  });

  it('5. Hiển thị các quán Thái Nguyên mới thêm (Juicy Signature, SUN, Hẻmm, LUSH, Phê La, Bếp MyA, November, Layback) kèm ảnh bìa tối ưu và thực đơn đầy đủ', async () => {
    const user = userEvent.setup();
    render(<App />);

    const laybackCardTitle = await screen.findByText('Layback — Từ vùng trà đặc sản Thái Nguyên');
    const coverImg = screen.getByRole('img', { name: 'Layback — Từ vùng trà đặc sản Thái Nguyên' });
    expect(coverImg).toHaveAttribute('src', 'images/layback/cover.jpg');

    const sunCover = screen.getByRole('img', { name: 'SUN — Tea · Cafe · Cake · Fast food' });
    expect(sunCover).toHaveAttribute('src', 'images/sun/cover.jpg');

    const hemmCover = screen.getByRole('img', { name: 'Hẻmm Tea & Coffee' });
    expect(hemmCover).toHaveAttribute('src', 'images/hemm/cover.jpg');

    const lushCover = screen.getByRole('img', { name: 'LUSH — Matcha and Teahouse' });
    expect(lushCover).toHaveAttribute('src', 'images/lush/cover.jpg');

    const pheLaCover = screen.getByRole('img', { name: 'Phê La — Thái Nguyên' });
    expect(pheLaCover).toHaveAttribute('src', 'images/phe-la/cover.jpg');

    const novemberCover = screen.getByRole('img', { name: 'November — Tea & Dessert' });
    expect(novemberCover).toHaveAttribute('src', 'images/november/cover.jpg');

    const myaCover = screen.getByRole('img', { name: 'Bếp MyA — Bò Nướng Phố Cổ' });
    expect(myaCover).toHaveAttribute('src', 'images/bep-mya/cover.jpg');

    const juicyCover = screen.getByRole('img', { name: 'Juicy Signature' });
    expect(juicyCover).toHaveAttribute('src', 'images/juicy/cover.jpg');

    const theOCover = screen.getByRole('img', { name: 'The O — xin chào' });
    expect(theOCover).toHaveAttribute('src', 'images/the-o/cover.jpg');

    const diepTraCover = screen.getByRole('img', { name: 'Diệp Trà' });
    expect(diepTraCover).toHaveAttribute('src', 'images/diep-tra/cover.jpg');

    const laCharmCover = screen.getByRole('img', { name: 'La Charm' });
    expect(laCharmCover).toHaveAttribute('src', 'images/la-charm/cover.jpg');

    const aLoiCover = screen.getByRole('img', { name: 'À Lôi Tea & Coffee' });
    expect(aLoiCover).toHaveAttribute('src', 'images/a-loi/cover.jpg');

    const phaLuongCover = screen.getByRole('img', {
      name: 'Pha Luông — Đặc Sản Trà Ô Long Tây Bắc',
    });
    expect(phaLuongCover).toHaveAttribute('src', 'images/pha-luong/cover.jpg');

    await user.click(screen.getByText('Pha Luông — Đặc Sản Trà Ô Long Tây Bắc'));
    const phaLuongModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(phaLuongModal).getByText(
        '568 Đường Lương Ngọc Quyến, P. Đồng Quang, TP. Thái Nguyên'
      )
    ).toBeInTheDocument();
    expect(within(phaLuongModal).getByText('07:00 – 23:00')).toBeInTheDocument();
    expect(
      within(phaLuongModal).getByText('[Trà Sữa Đậm Vị Đặc Biệt] Dẻ "Tây Bắc"')
    ).toBeInTheDocument();
    expect(within(phaLuongModal).getByText('[Món Mới] Ô long dâu Mộc Châu')).toBeInTheDocument();
    expect(within(phaLuongModal).getByText('[Đồ Ăn Vặt] Bánh mỳ que 5 cái')).toBeInTheDocument();
    await user.click(within(phaLuongModal).getByRole('button', { name: 'Đóng chi tiết' }));

    const laTraCover = screen.getByRole('img', {
      name: 'Là Trà — Trà Shan Tuyết Cổ Thụ Pha Máy',
    });
    expect(laTraCover).toHaveAttribute('src', 'images/la-tra/cover.jpg');

    await user.click(screen.getByText('Là Trà — Trà Shan Tuyết Cổ Thụ Pha Máy'));
    const laTraModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(laTraModal).getByText(
        '524 Đường Phan Đình Phùng, P. Phan Đình Phùng, TP. Thái Nguyên'
      )
    ).toBeInTheDocument();
    expect(within(laTraModal).getByText('07:30 – 22:30')).toBeInTheDocument();
    expect(
      within(laTraModal).getByText('[Trà Sữa Pha Máy Đậm Vị] "Tây Côn Lĩnh" Hồng Trà')
    ).toBeInTheDocument();
    expect(within(laTraModal).getByText('[Matcha] Matcha Mơ Xoài')).toBeInTheDocument();
    expect(within(laTraModal).getByText('[Topping] Trân Châu Mộc Miên')).toBeInTheDocument();
    await user.click(within(laTraModal).getByRole('button', { name: 'Đóng chi tiết' }));

    const litiCover = screen.getByRole('img', { name: 'LiTi House — Coffee & Tea' });
    expect(litiCover).toHaveAttribute('src', 'images/liti-house/cover.jpg');

    await user.click(screen.getByText('LiTi House — Coffee & Tea'));
    const litiModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(litiModal).getByText('Đường số 4 (Làn 4), KĐT Hồ Xương Rồng, TP. Thái Nguyên')
    ).toBeInTheDocument();
    expect(within(litiModal).getByText('08:00 – 23:00')).toBeInTheDocument();
    expect(within(litiModal).getByText('[Cà Phê] Cafe Kem Bánh Biscoff')).toBeInTheDocument();
    expect(within(litiModal).getByText('[Trà Đá Xay] Ổi Đá Tuyết Yêu Thương')).toBeInTheDocument();
    expect(within(litiModal).getByText('[Topping] Trân Châu Trắng')).toBeInTheDocument();
    await user.click(within(litiModal).getByRole('button', { name: 'Đóng chi tiết' }));

    const theAnCover = screen.getByRole('img', { name: 'The An — Tea · Coffee · Seasonal Drinks' });
    expect(theAnCover).toHaveAttribute('src', 'images/the-an/cover.jpg');

    await user.click(screen.getByText('The An — Tea · Coffee · Seasonal Drinks'));
    const theAnModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(theAnModal).getByText(
        'Số nhà 68, Lô 02 Đường Bắc Sơn, P. Phan Đình Phùng, TP. Thái Nguyên'
      )
    ).toBeInTheDocument();
    expect(within(theAnModal).getByText('Chưa cập nhật giờ mở cửa')).toBeInTheDocument();
    expect(within(theAnModal).getByText('[Matcha & Cacao] Matcha Latte')).toBeInTheDocument();
    expect(within(theAnModal).getByText('[Topping] Trân Châu Bánh Bò')).toBeInTheDocument();
    await user.click(within(theAnModal).getByRole('button', { name: 'Đóng chi tiết' }));

    const khauMayCover = screen.getByRole('img', { name: 'Khau Mây — Hương trong Nếp Trà' });
    expect(khauMayCover).toHaveAttribute('src', 'images/khau-may/cover.jpg');

    await user.click(screen.getByText('Khau Mây — Hương trong Nếp Trà'));
    const khauMayModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(khauMayModal).getByText('65 Hoàng Văn Thụ, TP. Thái Nguyên')).toBeInTheDocument();
    expect(within(khauMayModal).getByText('[Nếp Mây] Shan Khau Mây')).toBeInTheDocument();
    expect(within(khauMayModal).getByText('[Bánh] Tiramisu matcha')).toBeInTheDocument();
    expect(within(khauMayModal).getByText('[Topping] Trân Châu Shan Trà')).toBeInTheDocument();
    await user.click(within(khauMayModal).getByRole('button', { name: 'Đóng chi tiết' }));

    const celloCover = screen.getByRole('img', { name: 'CELLO — Trà sữa, Matcha' });
    expect(celloCover).toHaveAttribute('src', 'images/cello/cover.jpg');

    await user.click(screen.getByText('CELLO — Trà sữa, Matcha'));
    const celloModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(celloModal).getByText('476 Đường Lương Ngọc Quyến, TP. Thái Nguyên')).toBeInTheDocument();
    expect(within(celloModal).getByText('[Matcha] Matcha Latte')).toBeInTheDocument();
    expect(within(celloModal).getByText('[Topping] Kem hạt dẻ cười')).toBeInTheDocument();
    await user.click(within(celloModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('À Lôi Tea & Coffee'));
    const aLoiModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(aLoiModal).getByText(/0964 969 313/)).toBeInTheDocument();
    expect(within(aLoiModal).getByText('[Bingsu] Bingsu Dâu Tây')).toBeInTheDocument();
    expect(
      within(aLoiModal).getByText('[Bánh & Đặc Biệt] Chocobomb Mùa Giáng Sinh')
    ).toBeInTheDocument();
    await user.click(within(aLoiModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('La Charm'));
    const laCharmModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(laCharmModal).getByText('Số nhà 65A, Phố Đồng Quang, P. Đồng Quang, TP. Thái Nguyên')
    ).toBeInTheDocument();
    expect(within(laCharmModal).getByText(/Hotline: 0921\.129\.111/)).toBeInTheDocument();
    expect(within(laCharmModal).getByText('[Ca Fé] Cafe Kem Buôn Mê')).toBeInTheDocument();
    expect(within(laCharmModal).getByText('[Cold Brew] Cold Brew Bưởi Hồng Bì')).toBeInTheDocument();
    expect(within(laCharmModal).getByText('[Topping] Hạt Nổ Củ Năng')).toBeInTheDocument();
    await user.click(within(laCharmModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('Diệp Trà'));
    const diepTraModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(diepTraModal).getByText(
        'Số 66, Đường Phan Bội Châu, Phường Phan Đình Phùng, TP. Thái Nguyên'
      )
    ).toBeInTheDocument();
    expect(within(diepTraModal).getByText('[Cà Phê] Cà Phê Tiramisu')).toBeInTheDocument();
    expect(within(diepTraModal).getByText('[Trà Sữa] Diệp Trà Cổ')).toBeInTheDocument();
    expect(
      within(diepTraModal).getByText('[Topping] Trân Châu Phô Mai (5 Viên)')
    ).toBeInTheDocument();
    await user.click(within(diepTraModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('The O — xin chào'));
    const theOModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(theOModal).getByText('Số 1 Phan Bội Châu, P. Phan Đình Phùng, TP. Thái Nguyên')
    ).toBeInTheDocument();
    expect(within(theOModal).getByText('[Cà Phê] Cà Phê Mè Rang Củi')).toBeInTheDocument();
    expect(within(theOModal).getByText('[Matcha] Coco Matcha')).toBeInTheDocument();
    expect(within(theOModal).getByText('[Topping] Kem Muối / Kem Mè Đen')).toBeInTheDocument();
    await user.click(within(theOModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('Juicy Signature'));
    const juicyModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(juicyModal).getByText('111 Bắc Sơn')).toBeInTheDocument();
    expect(within(juicyModal).getByText('Hotline: 096 6212600')).toBeInTheDocument();
    expect(within(juicyModal).getByText('Chưa cập nhật giờ mở cửa')).toBeInTheDocument();
    expect(
      within(juicyModal).getByText('[Signature Thủ Công] Ôlong Sen Cốm Dẻo')
    ).toBeInTheDocument();
    expect(within(juicyModal).getByText('[Topping] Thạch Dừa Giòn')).toBeInTheDocument();
    expect(within(juicyModal).getAllByText('55.000đ').length).toBeGreaterThan(0);
    expect(within(juicyModal).getByText('8.000đ')).toBeInTheDocument();
    await user.click(within(juicyModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('Aimee — Matcha & Tea'));
    const aimeeModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(aimeeModal).getByText('[Matcha & Houjicha] Matcha Cold Whisk Premium')
    ).toBeInTheDocument();
    expect(within(aimeeModal).getAllByText('60.000đ').length).toBeGreaterThan(0);
    await user.click(within(aimeeModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('DETIÉ The Cottage (Dulands)'));
    const detieModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(detieModal).getByText('[Hoa quả thanh mát] Nhãn Dừa Bông Tuyết')).toBeInTheDocument();
    expect(within(detieModal).getAllByText('50.000đ').length).toBeGreaterThan(0);
    await user.click(within(detieModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('SUN — Tea · Cafe · Cake · Fast food'));
    const sunModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(sunModal).getByText('[Đồ Theo Mùa] Dừa Nhãn Thanh Sen')).toBeInTheDocument();
    expect(within(sunModal).getAllByText('50.000đ').length).toBeGreaterThan(0);
    await user.click(within(sunModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('Hẻmm Tea & Coffee'));
    const hemmModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(hemmModal).getByText('[Dừa Xiêm] Sen Xanh')).toBeInTheDocument();
    expect(within(hemmModal).getAllByText('50.000đ').length).toBeGreaterThan(0);
    await user.click(within(hemmModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('LUSH — Matcha and Teahouse'));
    const lushModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(lushModal).getByText('[Matcha Fusion] Matcha Kem Chuối')).toBeInTheDocument();
    expect(within(lushModal).getAllByText('55.000đ').length).toBeGreaterThan(0);
    await user.click(within(lushModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('Phê La — Thái Nguyên'));
    const phelaModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(phelaModal).getByText('[Syphon] Ô Long Sữa Phê La')).toBeInTheDocument();
    expect(within(phelaModal).getAllByText('54.000đ').length).toBeGreaterThan(0);
    await user.click(within(phelaModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(laybackCardTitle);
    const detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(detailModal).getByText('[Trà đặc sản] Trà Sữa Trung Du')).toBeInTheDocument();
    expect(within(detailModal).getAllByText('40.000đ').length).toBeGreaterThan(0);
    expect(within(detailModal).getByText('49.000đ')).toBeInTheDocument();
    await user.click(within(detailModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('November — Tea & Dessert'));
    const novModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(within(novModal).getByText('[Trà sữa pha máy] Trà Shan mật cổ thụ')).toBeInTheDocument();
    await user.click(within(novModal).getByRole('button', { name: 'Đóng chi tiết' }));

    await user.click(screen.getByText('Bếp MyA — Bò Nướng Phố Cổ'));
    const myaModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    expect(
      within(myaModal).getByText('[Nướng Chảo Gang] Set Nướng Đặc Biệt (350k / 550k)')
    ).toBeInTheDocument();
    expect(within(myaModal).getByText('350.000đ')).toBeInTheDocument();
  }, 45000);

  it('6. Ẩn hoàn toàn nút Đồng bộ, Thêm/Sửa/Xóa quán và Sao lưu/Nhập JSON trên tên miền ngoài (chế độ chỉ xem)', async () => {
    expect(isLocalAdminHost({ protocol: 'http:', hostname: 'localhost' })).toBe(true);
    expect(isLocalAdminHost({ protocol: 'http:', hostname: '127.0.0.1' })).toBe(true);
    expect(isLocalAdminHost({ protocol: 'https:', hostname: 'app-an-choi.vercel.app' })).toBe(false);
    expect(isLocalAdminHost({ protocol: 'http:', hostname: '192.168.1.10' })).toBe(false);

    const user = userEvent.setup();
    window.history.pushState({}, '', '/?mode=view');
    try {
      render(<App />);

      expect(await screen.findByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();

      expect(screen.queryByRole('button', { name: /Đồng bộ/i })).toBeNull();
      expect(screen.queryByRole('button', { name: /Thêm quán/i })).toBeNull();
      expect(screen.queryByRole('button', { name: /Sao lưu JSON/i })).toBeNull();
      expect(screen.queryByText(/Nhập JSON/i)).toBeNull();
      expect(screen.queryByRole('button', { name: /Khôi phục mẫu/i })).toBeNull();
      expect(screen.getByRole('button', { name: /Hôm nay ăn gì\?/i })).toBeInTheDocument();

      await user.click(screen.getByText('Thái Lab — Trà Thái Nguyên'));
      const detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
      expect(within(detailModal).queryByRole('button', { name: /Sửa quán/i })).toBeNull();
      expect(within(detailModal).queryByRole('button', { name: /^Xóa$/i })).toBeNull();
      expect(within(detailModal).getByText('[Matcha] Matcha kem muối dẻo')).toBeInTheDocument();
    } finally {
      window.history.pushState({}, '', '/');
    }
  });

  it('7. Chạm hoặc vuốt xuống thanh ngang trên cùng để đóng chi tiết quán & chi tiết món', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Hẻmm Tea & Coffee')).toBeInTheDocument();
    await user.click(screen.getByText('Hẻmm Tea & Coffee'));

    let detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    await user.click(within(detailModal).getByText('[Dừa Xiêm] Sen Xanh'));

    const lightbox = screen.getByRole('button', { name: 'Đóng chi tiết món' }).closest('.bg-white');
    await user.click(within(lightbox).getByRole('button', { name: 'Vuốt xuống hoặc chạm để đóng' }));
    expect(screen.queryByRole('button', { name: 'Đóng chi tiết món' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Đóng chi tiết' })).toBeInTheDocument();

    detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    await user.click(within(detailModal).getByRole('button', { name: 'Vuốt xuống hoặc chạm để đóng' }));
    expect(screen.queryByRole('button', { name: 'Đóng chi tiết' })).toBeNull();

    // Re-open and test swipe-down gesture on the grab bar
    await user.click(screen.getByText('Hẻmm Tea & Coffee'));
    detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    const handleBtn = within(detailModal).getByRole('button', {
      name: 'Vuốt xuống hoặc chạm để đóng',
    });
    fireEvent.touchStart(handleBtn, { touches: [{ clientY: 100 }] });
    fireEvent.touchMove(handleBtn, { touches: [{ clientY: 220 }] });
    fireEvent.touchEnd(handleBtn);

    expect(screen.queryByRole('button', { name: 'Đóng chi tiết' })).toBeNull();
  });

  it('8. Khóa cuộn nền khi mở modal, bấm X đóng ổn định khi chạm cảm ứng và vuốt Back không thoát app đột ngột', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText('Hẻmm Tea & Coffee')).toBeInTheDocument();
    expect(document.body.classList.contains('modal-open')).toBe(false);

    // Open DetailModal and verify body scroll lock + tapping X (with touchStart/touchEnd) closes cleanly
    await user.click(screen.getByText('Hẻmm Tea & Coffee'));
    expect(document.body.classList.contains('modal-open')).toBe(true);

    const closeBtn = screen.getByRole('button', { name: 'Đóng chi tiết' });
    fireEvent.touchStart(closeBtn, { touches: [{ clientY: 80 }] });
    fireEvent.touchEnd(closeBtn);
    await user.click(closeBtn);

    expect(screen.queryByRole('button', { name: 'Đóng chi tiết' })).toBeNull();
    expect(document.body.classList.contains('modal-open')).toBe(false);

    // Open DetailModal -> DishLightboxModal, verify layered Back closes one modal at a time
    await user.click(screen.getByText('Hẻmm Tea & Coffee'));
    const detailModal = screen.getByRole('button', { name: 'Đóng chi tiết' }).closest('.bg-white');
    await user.click(within(detailModal).getByText('[Dừa Xiêm] Sen Xanh'));
    expect(screen.getByRole('button', { name: 'Đóng chi tiết món' })).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('button', { name: 'Đóng chi tiết món' })).toBeNull();
    expect(screen.getByRole('button', { name: 'Đóng chi tiết' })).toBeInTheDocument();

    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.queryByRole('button', { name: 'Đóng chi tiết' })).toBeNull();

    // Swiping Back on Home screen prompts exit confirmation instead of exiting immediately
    act(() => {
      window.dispatchEvent(new PopStateEvent('popstate'));
    });
    expect(screen.getByText('Thoát ứng dụng?')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ở lại' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Thoát' })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Ở lại' }));
    expect(screen.queryByText('Thoát ứng dụng?')).toBeNull();
  });

  it('9. Đổi chế độ xem Thẻ lớn / Lưới / Gọn (lưu localStorage) và lọc nhanh theo tuyến đường', async () => {
    const user = userEvent.setup();
    render(<App />);

    expect(await screen.findByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();

    const gridBtn = screen.getByRole('button', { name: 'Xem kiểu Lưới' });
    await user.click(gridBtn);
    expect(gridBtn).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('hom-nay-an-gi-view-mode')).toBe('grid');

    const compactBtn = screen.getByRole('button', { name: 'Xem kiểu Gọn' });
    await user.click(compactBtn);
    expect(compactBtn).toHaveAttribute('aria-pressed', 'true');
    expect(localStorage.getItem('hom-nay-an-gi-view-mode')).toBe('compact');

    const quickBar = screen.getByLabelText('Lọc nhanh theo tuyến đường và gu món');
    const pbcChip = within(quickBar).getByRole('button', { name: /Phan Bội Châu/i });
    await user.click(pbcChip);

    expect(screen.getByText('Hiển thị 4 quán')).toBeInTheDocument();
    expect(screen.getByText('Diệp Trà')).toBeInTheDocument();
    expect(screen.getByText('The O — xin chào')).toBeInTheDocument();

    // Toggling the active street chip off restores all places
    await user.click(pbcChip);
    expect(screen.getByText(`Hiển thị ${TOTAL_SEED} quán`)).toBeInTheDocument();
  });
});

describe('RandomPicker component', () => {
  it('filters live candidates including openNowOnly, spins roulette wheel, and picks a place', () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date(2026, 11, 7, 15, 0, 0));
      const onClose = vi.fn();
      const onViewDetail = vi.fn();

      render(
        <RandomPicker
          isOpen
          places={seedPlaces}
          onClose={onClose}
          onViewDetail={onViewDetail}
        />
      );

      expect(screen.getByText(`Tìm thấy ${TOTAL_SEED} quán phù hợp`)).toBeInTheDocument();

      fireEvent.click(screen.getByLabelText(/Chỉ chọn quán Đang mở cửa/i));
      expect(screen.getByText('Tìm thấy 16 quán phù hợp')).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: /Quay chọn quán!/i }));
      expect(screen.getByText('Đang quay chọn quán...')).toBeInTheDocument();

      act(() => {
        vi.runAllTimers();
      });

      expect(screen.getByText('Chốt đơn quán này!')).toBeInTheDocument();
      expect(screen.getByText(/^(Đang mở|Mở 24\/7)$/)).toBeInTheDocument();

      fireEvent.click(screen.getByRole('button', { name: 'Xem menu' }));
      expect(onClose).toHaveBeenCalledTimes(1);
      expect(onViewDetail).toHaveBeenCalledTimes(1);
    } finally {
      vi.useRealTimers();
    }
  });
});

