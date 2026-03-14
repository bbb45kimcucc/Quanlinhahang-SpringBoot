import React from 'react';
import { QRCode } from 'qrcode.react'; // Import component

const MyQRCodeGenerator = ({ dataValue, size = 256 }) => {
    
    // Dữ liệu bạn muốn mã hóa (ví dụ: link, text, hoặc thông tin thanh toán)
    const valueToEncode = dataValue || "https://google.com";

    return (
        <div className="flex flex-col items-center p-4">
            <h3 className="font-bold mb-3">Mã QR của bạn</h3>
            
            {/* Component QRCode */}
            <QRCode 
                value={valueToEncode} // Dữ liệu mã hóa
                size={size}           // Kích thước (pixel)
                level={"H"}           // Mức độ sửa lỗi (L, M, Q, H - H là cao nhất)
                includeMargin={true}  // Thêm viền trắng xung quanh
                fgColor="#000000"     // Màu mã QR
            />

            <p className="mt-4 text-sm text-gray-500">Quét để xem thông tin.</p>
        </div>
    );
};

export default MyQRCodeGenerator;