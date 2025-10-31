const Review = require('../models/Review');
const path = require('path');
const fs = require('fs');


exports.addReview = async (req, res) => {
    try {
        const { tour_id, rating, comment } = req.body;
        
        if (!req.user || req.user.id === undefined) {
             return res.status(401).json({ success: false, message: 'Người dùng không được xác thực.' });
        }
        const user_id = req.user.id;

        if (!tour_id || !rating || !comment) {
            return res.status(400).json({ success: false, message: 'Tour ID, rating, và comment là bắt buộc.' });
        }
        if (isNaN(parseInt(rating)) || parseInt(rating) < 1 || parseInt(rating) > 5) {
            return res.status(400).json({ success: false, message: 'Rating phải là số từ 1 đến 5.' });
        }


        const imageUrls = [];
        const savedFilePaths = []; // To keep track of files saved to disk for potential cleanup

        if (req.files && req.files.reviewImages) {
            const reviewImages = Array.isArray(req.files.reviewImages) ? req.files.reviewImages : [req.files.reviewImages];
            
            const uploadDir = path.join(__dirname, '../uploads/review_images');
            if (!fs.existsSync(uploadDir)) {
                fs.mkdirSync(uploadDir, { recursive: true });
            }

            for (const imageFile of reviewImages) {
                if (!imageFile.mimetype.startsWith('image')) {
                    // Optionally skip non-image files or return an error
                    console.warn(`Skipping non-image file: ${imageFile.name}`);
                    continue;
                }
                const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
                const fileName = `review-${user_id}-${tour_id}-${uniqueSuffix}${path.extname(imageFile.name)}`;
                const filePath = path.join(uploadDir, fileName);
                
                try {
                    await imageFile.mv(filePath);
                    imageUrls.push(`/uploads/review_images/${fileName}`);
                    savedFilePaths.push(filePath); // Add to list for potential cleanup
                } catch (uploadError) {
                    console.error("Error moving uploaded file:", uploadError);
                    // Cleanup already saved files for this request if one fails
                    savedFilePaths.forEach(fp => fs.existsSync(fp) && fs.unlinkSync(fp));
                    return res.status(500).json({ success: false, message: 'Lỗi khi tải lên hình ảnh.' });
                }
            }
        }

        const reviewData = { tour_id, user_id, rating: parseInt(rating), comment, imageUrls };
        const newReview = await Review.createReview(reviewData);

        res.status(201).json({ success: true, message: 'Thêm đánh giá thành công!', review: newReview });
    } catch (error) {
        console.error('Add review error:', error);
        // If error is not from file upload, imageUrls might still contain paths to files that were "saved" by createReview before rollback
        // This is handled inside createReview now.
        res.status(500).json({ success: false, message: 'Lỗi khi thêm đánh giá.', error: error.message });
    }
};

exports.getTourReviews = async (req, res) => {
    try {
        const { tourId } = req.params;
        if (isNaN(parseInt(tourId))) {
            return res.status(400).json({ success: false, message: 'Tour ID không hợp lệ.' });
        }
        const reviews = await Review.getReviewsByTourId(tourId);
        res.status(200).json({ success: true, reviews });
    } catch (error) {
        console.error('Get tour reviews error:', error);
        res.status(500).json({ success: false, message: 'Lỗi khi lấy danh sách đánh giá.', error: error.message });
    }
};

exports.getReviewStatsByTour = async (req, res) => {
  try {
    const { tourId } = req.params;

    // Kiểm tra tourId có phải là một số hợp lệ không
    if (!tourId || isNaN(parseInt(tourId, 10))) {
      return res.status(400).json({ message: "Tour ID không hợp lệ." });
    }

    // Gọi hàm từ model để lấy thống kê
    const stats = await Review.getReviewStatsByTourId(parseInt(tourId, 10));
    
    // Trả về kết quả thành công
    return res.status(200).json(stats);

  } catch (error) {
    console.error(" Lỗi tại getReviewStatsByTour:", error);
    res.status(500).json({
      message: "Đã xảy ra lỗi khi lấy dữ liệu thống kê review.",
      error: error.message,
    });
  }
};