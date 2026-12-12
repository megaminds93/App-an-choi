import { useEffect, useRef, useState } from 'react';
import { Camera, Plus, Trash2, X } from 'lucide-react';
import { COVER_PRESETS, PLACE_CATEGORIES, RATING_OPTIONS } from '../data/constants';
import { uploadImageToCloud } from '../services/syncService';
import SheetHandle, { useSheetDismiss } from './SheetHandle';

function createEmptyMenuRow(type = 'food', signature = false) {
  return {
    id: `draft-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
    name: '',
    desc: '',
    type,
    price: '',
    signature,
    photo: '',
  };
}

export default function PlaceFormModal({ isOpen, editingPlace, onClose, onSave, onToast }) {
  const [name, setName] = useState('');
  const [category, setCategory] = useState('Ăn sáng');
  const [rating, setRating] = useState('4.5');
  const [hours, setHours] = useState('');
  const [address, setAddress] = useState('');
  const [direction, setDirection] = useState('');
  const [note, setNote] = useState('');
  const [coverId, setCoverId] = useState('pho');
  const [customCover, setCustomCover] = useState('');
  const [menuRows, setMenuRows] = useState([]);

  const nameInputRef = useRef(null);
  const addressInputRef = useRef(null);
  const { panelStyle, handleDragHandlers, movedRef } = useSheetDismiss(onClose);

  useEffect(() => {
    if (!isOpen) return;
    if (editingPlace) {
      setName(editingPlace.name || '');
      setCategory(editingPlace.category || 'Ăn sáng');
      setRating(String(editingPlace.rating || 4.5));
      setHours(editingPlace.hours || '');
      setAddress(editingPlace.address || '');
      setDirection(editingPlace.direction || '');
      setNote(editingPlace.note || '');
      setCoverId(editingPlace.coverId || 'pho');
      setCustomCover(editingPlace.customCover || '');
      const existingMenu = (editingPlace.menu || []).map((m) => ({
        id: m.id,
        name: m.name || '',
        desc: m.desc || '',
        type: m.type || 'food',
        price: m.price ? String(m.price) : '',
        signature: Boolean(m.signature),
        photo: m.photo || '',
      }));
      setMenuRows(existingMenu.length > 0 ? existingMenu : [createEmptyMenuRow()]);
    } else {
      setName('');
      setCategory('Ăn sáng');
      setRating('4.5');
      setHours('');
      setAddress('');
      setDirection('');
      setNote('');
      setCoverId('pho');
      setCustomCover('');
      setMenuRows([createEmptyMenuRow('food', true), createEmptyMenuRow('drink', false)]);
    }
  }, [isOpen, editingPlace]);

  if (!isOpen) return null;

  const handleCoverUpload = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { url, uploadedToCloud } = await uploadImageToCloud(file, {
        folder: 'covers',
        maxWidth: 800,
        maxHeight: 600,
        quality: 0.78,
      });
      setCustomCover(url);
      onToast(
        uploadedToCloud
          ? 'Đã nén và tải ảnh bìa quán lên Firebase Storage!'
          : 'Đã tải ảnh bìa quán lên!'
      );
    } catch (err) {
      onToast('Không thể đọc file ảnh này.');
    }
  };

  const handleDishPhotoUpload = async (rowId, e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const { url, uploadedToCloud } = await uploadImageToCloud(file, {
        folder: 'dishes',
        maxWidth: 320,
        maxHeight: 320,
        quality: 0.76,
      });
      setMenuRows((prev) =>
        prev.map((row) => (row.id === rowId ? { ...row, photo: url } : row))
      );
      onToast(
        uploadedToCloud
          ? 'Đã tải ảnh món ăn lên Firebase Storage!'
          : 'Đã thêm ảnh cho món ăn!'
      );
    } catch (err) {
      onToast('Không thể đọc file ảnh này.');
    }
  };

  const updateRowField = (rowId, field, value) => {
    setMenuRows((prev) =>
      prev.map((row) => (row.id === rowId ? { ...row, [field]: value } : row))
    );
  };

  const handleSubmit = (e) => {
    if (e) e.preventDefault();
    const trimmedName = name.trim();
    const trimmedAddress = address.trim();

    if (!trimmedName) {
      onToast('Vui lòng nhập tên quán!');
      nameInputRef.current?.focus();
      return;
    }
    if (!trimmedAddress) {
      onToast('Vui lòng nhập địa chỉ chi tiết của quán!');
      addressInputRef.current?.focus();
      return;
    }

    const now = Date.now();
    const menu = menuRows
      .filter((r) => r.name.trim())
      .map((r, idx) => ({
        id: r.id && !r.id.startsWith('draft-') ? r.id : `item-${now}-${idx}`,
        name: r.name.trim(),
        type: r.type,
        price: parseInt(r.price, 10) || 0,
        signature: Boolean(r.signature),
        desc: r.desc.trim(),
        photo: r.photo || '',
      }));

    onSave({
      editId: editingPlace ? editingPlace.id : null,
      payload: {
        name: trimmedName,
        category,
        rating: parseFloat(rating) || 4.5,
        hours: hours.trim(),
        address: trimmedAddress,
        direction: direction.trim(),
        note: note.trim(),
        coverId,
        customCover: customCover || '',
        menu,
      },
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-espresso/55 backdrop-blur-xs flex mobile-sheet-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={panelStyle}
        className="bg-white w-full sm:max-w-2xl max-h-[92vh] flex flex-col overflow-hidden shadow-2xl border border-stone-200 mobile-sheet-panel safe-bottom"
      >
        <SheetHandle onClose={onClose} dragHandlers={handleDragHandlers} movedRef={movedRef} />
        <div className="px-5 py-4 border-b border-stone-100 flex items-center justify-between shrink-0">
          <h2 className="text-lg font-extrabold text-espresso">
            {editingPlace ? 'Chỉnh sửa quán' : 'Thêm quán mới'}
          </h2>
          <button
            type="button"
            aria-label="Đóng biểu mẫu"
            onClick={onClose}
            className="p-1.5 text-stone-400 hover:text-espresso rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto overscroll-contain p-5 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div className="sm:col-span-2">
              <label htmlFor="inputName" className="block text-xs font-bold text-stone-700 mb-1">
                Tên quán <span className="text-red-500">*</span>
              </label>
              <input
                ref={nameInputRef}
                id="inputName"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="VD: Phở Bò Gia Truyền Cô Lan"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
              />
            </div>

            <div>
              <label htmlFor="inputCategory" className="block text-xs font-bold text-stone-700 mb-1">
                Loại hình
              </label>
              <select
                id="inputCategory"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
              >
                {PLACE_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <label htmlFor="inputRating" className="block text-xs font-bold text-stone-700 mb-1">
                  Đánh giá (1-5)
                </label>
                <select
                  id="inputRating"
                  value={rating}
                  onChange={(e) => setRating(e.target.value)}
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
                >
                  {!RATING_OPTIONS.some((opt) => opt.value === rating) && (
                    <option value={rating}>
                      {Number(rating).toFixed(1)} ★ (Hiện tại)
                    </option>
                  )}
                  {RATING_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="inputHours" className="block text-xs font-bold text-stone-700 mb-1">
                  Giờ mở cửa
                </label>
                <input
                  id="inputHours"
                  type="text"
                  value={hours}
                  onChange={(e) => setHours(e.target.value)}
                  placeholder="06:30 – 21:00"
                  className="w-full px-3 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
                />
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="inputAddress" className="block text-xs font-bold text-stone-700 mb-1">
                Địa chỉ chi tiết (Số nhà, đường, phường/quận){' '}
                <span className="text-red-500">*</span>
              </label>
              <input
                ref={addressInputRef}
                id="inputAddress"
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="VD: Số 128 đường Lương Ngọc Quyến, P. Hoàng Văn Thụ, TP. Thái Nguyên"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label
                htmlFor="inputDirection"
                className="block text-xs font-bold text-stone-700 mb-1"
              >
                Chỉ dẫn đường / Chỗ đỗ xe
              </label>
              <input
                id="inputDirection"
                type="text"
                value={direction}
                onChange={(e) => setDirection(e.target.value)}
                placeholder="VD: Đối diện cổng công viên, để xe máy miễn phí trước cửa"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="inputNote" className="block text-xs font-bold text-stone-700 mb-1">
                Ghi chú món nên thử
              </label>
              <input
                id="inputNote"
                type="text"
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="VD: Nước dùng đậm đà, nên đi trước 8h sáng kẻo hết thịt tái"
                className="w-full px-3.5 py-2.5 rounded-xl bg-stone-50 border border-stone-200 text-sm focus:outline-none focus:bg-white focus:border-terracotta-500"
              />
            </div>

            <div className="sm:col-span-2 space-y-2">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="block text-xs font-bold text-stone-700">
                  Ảnh bìa quán (chọn mẫu hoặc tải ảnh thật từ máy)
                </span>
                <div className="flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-terracotta-50 hover:bg-terracotta-100 text-terracotta-700 text-xs font-semibold border border-terracotta-200 transition cursor-pointer">
                    <Camera className="w-3.5 h-3.5" />
                    <span>Tải ảnh quán</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleCoverUpload}
                      className="hidden"
                    />
                  </label>
                  {customCover && (
                    <button
                      type="button"
                      onClick={() => setCustomCover('')}
                      className="inline-flex items-center gap-1 px-2 py-1 rounded-lg bg-stone-100 hover:bg-stone-200 text-stone-600 text-xs font-medium transition cursor-pointer"
                    >
                      Dùng ảnh mẫu
                    </button>
                  )}
                </div>
              </div>

              {customCover && (
                <div className="relative rounded-xl overflow-hidden h-36 border-2 border-terracotta-500 bg-stone-100">
                  <img
                    src={customCover}
                    alt="Ảnh quán tải lên"
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 px-2 py-0.5 rounded-md bg-black/65 text-white text-[11px] font-semibold">
                    Ảnh thật của bạn
                  </span>
                </div>
              )}

              <div className="grid grid-cols-4 gap-2">
                {COVER_PRESETS.map((preset) => {
                  const selected = coverId === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => setCoverId(preset.id)}
                      className={`relative rounded-xl overflow-hidden aspect-[4/3] border-2 transition cursor-pointer ${
                        selected
                          ? 'border-terracotta-500 ring-2 ring-terracotta-200'
                          : 'border-transparent opacity-75 hover:opacity-100'
                      }`}
                    >
                      <img
                        src={preset.src}
                        alt={preset.label}
                        className="w-full h-full object-cover"
                      />
                      <span className="absolute inset-x-0 bottom-0 bg-black/60 text-white text-[10px] font-semibold py-0.5 text-center">
                        {preset.label}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-stone-200 space-y-2.5">
            <div className="flex items-center justify-between">
              <div>
                <span className="text-sm font-bold text-espresso">
                  Thực đơn &amp; Giá tiền (VNĐ)
                </span>
                <p className="text-xs text-stone-500">
                  Bấm biểu tượng máy ảnh để thêm ảnh thật cho từng món, nhập tên và giá (VNĐ)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMenuRows((prev) => [...prev, createEmptyMenuRow()])}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-terracotta-50 hover:bg-terracotta-100 text-terracotta-700 text-xs font-bold transition cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Thêm món</span>
              </button>
            </div>

            <div className="space-y-2">
              {menuRows.map((row) => (
                <div
                  key={row.id}
                  className="flex flex-wrap sm:flex-nowrap gap-2 items-center bg-stone-50 p-2 rounded-xl border border-stone-200/70"
                >
                  <label
                    title="Tải ảnh món ăn"
                    className="relative w-10 h-10 rounded-lg border border-stone-200 bg-white hover:border-terracotta-400 flex items-center justify-center shrink-0 overflow-hidden cursor-pointer transition"
                  >
                    {row.photo ? (
                      <img
                        src={row.photo}
                        alt="Ảnh món"
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <Camera className="w-4 h-4 text-stone-400" />
                    )}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => handleDishPhotoUpload(row.id, e)}
                      className="hidden"
                    />
                  </label>

                  <div className="flex-1 min-w-[140px] flex flex-col gap-1">
                    <input
                      type="text"
                      value={row.name}
                      onChange={(e) => updateRowField(row.id, 'name', e.target.value)}
                      placeholder="Tên món (VD: Matcha latte)"
                      className="w-full px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-terracotta-500"
                    />
                    <input
                      type="text"
                      value={row.desc}
                      onChange={(e) => updateRowField(row.id, 'desc', e.target.value)}
                      placeholder="Mô tả món (VD: vị trà đậm, kèm kem muối...)"
                      className="w-full px-2.5 py-1 rounded-lg bg-white border border-stone-200 text-[11px] text-stone-600 focus:outline-none focus:border-terracotta-500"
                    />
                  </div>

                  <select
                    value={row.type}
                    onChange={(e) => updateRowField(row.id, 'type', e.target.value)}
                    className="w-24 px-2 py-1.5 rounded-lg bg-white border border-stone-200 text-xs focus:outline-none focus:border-terracotta-500"
                  >
                    <option value="food">Đồ ăn</option>
                    <option value="drink">Đồ uống</option>
                  </select>

                  <input
                    type="number"
                    min="0"
                    step="1000"
                    value={row.price}
                    onChange={(e) => updateRowField(row.id, 'price', e.target.value)}
                    placeholder="Giá (đ)"
                    className="w-24 sm:w-28 px-2.5 py-1.5 rounded-lg bg-white border border-stone-200 text-xs sm:text-sm focus:outline-none focus:border-terracotta-500"
                  />

                  <div className="flex items-center gap-1 shrink-0">
                    <label
                      title="Món tủ (Signature)"
                      className="inline-flex items-center justify-center w-7 h-7 rounded-lg hover:bg-amber-100 cursor-pointer"
                    >
                      <input
                        type="checkbox"
                        checked={row.signature}
                        onChange={(e) => updateRowField(row.id, 'signature', e.target.checked)}
                        className="accent-amber-500 cursor-pointer"
                      />
                    </label>
                    <button
                      type="button"
                      aria-label="Xóa món"
                      onClick={() =>
                        setMenuRows((prev) => prev.filter((item) => item.id !== row.id))
                      }
                      className="w-7 h-7 rounded-lg text-stone-400 hover:text-red-600 hover:bg-red-50 flex items-center justify-center transition cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </form>

        <div className="px-5 py-3.5 bg-stone-50 border-t border-stone-200 flex items-center justify-end gap-2 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="touch-target px-4 py-2 rounded-xl bg-white hover:bg-stone-100 border border-stone-200 text-sm font-semibold text-stone-700 transition cursor-pointer"
          >
            Hủy
          </button>
          <button
            type="button"
            onClick={handleSubmit}
            className="touch-target px-5 py-2 rounded-xl bg-terracotta-500 hover:bg-terracotta-600 text-white text-sm font-bold shadow-sm transition cursor-pointer"
          >
            Lưu quán
          </button>
        </div>
      </div>
    </div>
  );
}
