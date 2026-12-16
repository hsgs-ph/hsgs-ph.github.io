# Xác minh bản minh chứng AI công khai

Trạng thái: ĐÃ CÔNG BỐ VÀ XÁC NHẬN HTTPS. Ngày đưa bản đã duyệt lên GitHub: 2026-12-16T11:46:19+00:00.
Ngày truy xuất hồ sơ gốc: 2026-12-16T06:58:03.370898+00:00. Ngày chuẩn bị bản công khai: 2026-12-16T08:31:56+00:00.

Thời điểm tạo câu lệnh được trích xuất từ lịch sử tương tác Codex lưu tại máy tính phát triển. Ngày công bố trên GitHub là thời điểm đưa bản minh chứng lên website, không phải ngày tạo câu lệnh gốc.

## Phạm vi

Hồ sơ riêng đã truy xuất 54 lượt người dùng (16 kỹ thuật duy nhất và 38 công việc chung). Có 9 lượt liên quan Raspberry Pi, 12 ATmega128; 5 lượt thuộc cả hai nên không cộng trực tiếp hai số này. Bản công khai chọn 16 bản ghi: 8 liên quan Pi, 10 ATmega128, 5 thuộc cả hai, 3 website/hồ sơ. Danh sách được sắp theo createdAt gốc.

Mọi đoạn ghi TRÍCH ĐOẠN được lấy từ nội dung đã tồn tại; mọi vị trí che ghi [ĐÃ CHE: ...]. Với nội dung từ tệp đính kèm, timestamp là thời điểm user message dẫn tệp trong JSONL; bản tệp còn lưu khi truy xuất chưa được chứng minh là không thay đổi sau lần gửi. Không tự gán người nhập prompt cho học sinh/phụ huynh. Không công bố JSONL, mã nguồn riêng tư hoặc thư mục backup. Các file mã nguồn liên quan chỉ được nêu tên và mã kiểm kê; tệp hiện có có thể thuộc cải tiến sau, không tự coi là byte ngay sau lượt sửa.

## Hai loại mã băm

- originalPromptSha256 là SHA-256 thông điệp user message trong hồ sơ riêng. Nó có thể bao gồm wrapper dẫn tệp hoặc biểu mẫu; không phải mã băm nội dung công khai đã lược bỏ.
- attachmentSha256 là mã băm tệp đính kèm trong hồ sơ riêng, nếu có.
- recordFileSha256 và public_record_json_sha256 là SHA-256 đúng byte tệp records/ph-pNNNN.json của bản công khai.
- PUBLIC_SHA256_MANIFEST.txt chứa mã băm các tài liệu, dữ liệu và bản ghi công khai, không chứa chính nó. Tại thư mục public/ai-evidence, chạy: sha256sum -c downloads/PUBLIC_SHA256_MANIFEST.txt
- Mã băm manifest hồ sơ riêng tại lần đối chiếu: 021911adffb7b774979f46122275cd9ba8f4ca1d7f5c13b337882655bc081f4f. Đây chỉ là điểm đối chiếu hồ sơ riêng, không khẳng định GitHub đã lưu prompt trong quá khứ.

## Dữ liệu và thời gian

createdAt và timestampUTCOriginal giữ đúng chuỗi timestamp trong JSONL; createdAtVietnam chỉ chuyển sang GMT+7. retrievedAt lấy từ hồ sơ truy xuất. preparedAt là thời điểm tạo bản dẫn xuất. publishedAt ghi thời điểm bắt đầu công bố bản đã được duyệt lên GitHub; kết quả kiểm tra HTTPS được ghi riêng sau triển khai. Không dùng mtime hoặc ngày build làm ngày tạo prompt.

TIME_METADATA_BASELINE.json khóa metadata nguồn để đối chiếu. Mọi thay đổi metadata thời gian sau này phải có lý do, giá trị trước/sau, thời điểm sửa thực tế và nguồn trong timeMetadataHistory; không giả lập ngày commit. Phiên phản hồi chung PH-P0051/PH-P0052 được ghi rõ nguồn. PH-P0054 chưa có phản hồi final tiếp theo trong hồ sơ.

## Tài liệu

- PROMPT_LOG_PUBLIC.csv: nội dung công khai kèm metadata và hai loại mã băm.
- PROMPT_LOG_PUBLIC.pdf: bản đọc/in; văn bản có thể xuống dòng theo dàn trang, đối chiếu byte bằng JSON/CSV.
- DEVELOPMENT_TIMELINE_PUBLIC.pdf: tiến trình theo prompt và giới hạn xác minh.
- EVIDENCE_INDEX_PUBLIC.json: tập dữ liệu công khai; từng bản ghi tại ../records/.
- PHU_LUC_IX_LINK_MAPPING.csv: bảng đối chiếu điền Phụ lục IX, URL công khai, URL QR và thời điểm kiểm tra HTTPS.

## URL và QR

Đã xác nhận 16 URL HTTPS trả 200 và chứa đúng Prompt ID, timestamp nguồn. Mã QR tại ../qr/ được tạo sau bước xác nhận này. Tệp ../qr/VERIFIED_QR_URLS.json ghi thời điểm kiểm tra và mã băm HTML tại lần xác nhận; HTML có thể thay đổi ở lần xuất bản sau. Đường dẫn công khai chính: https://hsgs-ph.github.io/ai-evidence/.

## Những minh chứng chưa có

- Chưa tìm thấy prompt khởi tạo firmware và ứng dụng Raspberry Pi giai đoạn đầu trong lịch sử đã truy xuất.
- Chưa nối chính xác từng phiên bản chương trình với các lượt TN1–TN4.
- Không xác nhận danh tính người trực tiếp nhập prompt.
- Lần công bố này không kiểm thử phần cứng, không Verify/Read Flash, không thẩm định độc lập dữ liệu thí nghiệm.
