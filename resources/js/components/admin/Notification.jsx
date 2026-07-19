import React from 'react';

export default function Notification({ onMenuClick }) {
    return (
<div className="modal-box">
      <h3 className="font-bold text-lg">Hello!</h3>
      <p className="py-4">Data Lapangan Anda Berhasil Disimpan</p>
      <div className="modal-action">
      <form method="dialog">
          {/* if there is a button in form, it will close the modal */}
          <button className="btn">Tutup</button>
      </form>
      </div>
  </div>
   );
}