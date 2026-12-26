-- Drop cũ và tạo composite index cho reviews theo sản phẩm và ngày đánh giá mới nhất
DROP INDEX IF EXISTS "reviews_productId_idx";
CREATE INDEX "reviews_productId_createdAt_idx" ON "reviews"("productId", "createdAt" DESC);

-- CreateIndex cho tra cứu nhanh đơn hàng qua mã giao dịch cổng thanh toán (VNPay / VietQR)
CREATE INDEX "orders_paymentRef_idx" ON "orders"("paymentRef");
