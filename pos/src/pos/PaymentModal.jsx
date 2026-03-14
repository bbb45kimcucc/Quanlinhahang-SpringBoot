import React, { useState } from "react";
import { apiClient, formatMoney } from "../api/api";
import { Loader2, Clock, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";

export default function PaymentModal({
    total,
    tableId,
    tableName,
    onClose,
    sendMessage
}) {
    const [method, setMethod] = useState(null);
    const [qrUrl, setQrUrl] = useState(null);
    const [isLoading, setIsLoading] = useState(false);
    const [isWaitingForCash, setIsWaitingForCash] = useState(false);

    const handleSelectMethod = async (selectedMethod) => {
        setMethod(selectedMethod);

        // ================= TIỀN MẶT =================
        if (selectedMethod === "CASH") {
            sendMessage("/app/sync-cart", {
                type: "PAYMENT_REQUESTED",
                tableId,
                tableName,
                total,
                method: "CASH"
            });

            setIsWaitingForCash(true);
        }

        // ================= VNPAY =================
        if (selectedMethod === "VNPAY") {
            setIsLoading(true);
            try {
                const res = await apiClient.post(
                    "/payment/create_payment_url",
                    {
                        amount: total,
                        tableId,
                        tableName
                    }
                );

                setQrUrl(res.data.url);

                sendMessage("/app/sync-cart", {
                    type: "PAYMENT_REQUESTED",
                    tableId,
                    tableName,
                    total,
                    method: "VNPAY"
                });
            } catch (err) {
                alert("Lỗi tạo QR");
                setMethod(null);
            } finally {
                setIsLoading(false);
            }
        }
    };

    // ======= MÀN HÌNH CHỜ TIỀN MẶT =======
    if (isWaitingForCash) {
        return (
            <div className="fixed inset-0 bg-white z-50 flex flex-col items-center justify-center">
                <Clock size={80} className="text-yellow-500 mb-6 animate-bounce" />
                <h2 className="text-2xl font-bold mb-2">Đang chờ nhân viên</h2>
                <p>Bàn {tableName}</p>
                <Loader2 className="animate-spin mt-4" />
                <button
                    onClick={() => {
                        setIsWaitingForCash(false);
                        setMethod(null);
                    }}
                    className="mt-6 underline"
                >
                    Hủy
                </button>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-center items-center">
            <div className="bg-white p-8 rounded-3xl w-[380px] relative">
                <button onClick={onClose} className="absolute top-4 right-4">
                    <X />
                </button>

                <h2 className="text-center text-xl mb-4">
                    Thanh toán {tableName}
                </h2>
                <p className="text-center text-4xl font-bold mb-6">
                    {formatMoney(total)}
                </p>

                {!method && (
                    <>
                        <button
                            onClick={() => handleSelectMethod("CASH")}
                            className="w-full py-4 bg-green-500 text-white rounded-xl mb-4"
                        >
                            💵 Tiền mặt
                        </button>
                        <button
                            onClick={() => handleSelectMethod("VNPAY")}
                            className="w-full py-4 bg-blue-600 text-white rounded-xl"
                        >
                            📲 VNPAY
                        </button>
                    </>
                )}

                {method === "VNPAY" && (
                    <>
                        {isLoading ? (
                            <Loader2 className="animate-spin mx-auto" />
                        ) : (
                            <>
                                <QRCodeSVG value={qrUrl} size={200} />
                                <p className="mt-4 text-center text-sm text-gray-500">
                                    Quét để thanh toán
                                </p>
                            </>
                        )}
                        <button
                            onClick={() => setMethod(null)}
                            className="mt-6 underline text-sm"
                        >
                            Quay lại
                        </button>
                    </>
                )}
            </div>
        </div>
    );
}
