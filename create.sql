CREATE TYPE user_role_enum AS ENUM ('student', 'instructor', 'admin');
CREATE TYPE course_status_enum AS ENUM ('pending', 'published', 'draft');
CREATE TYPE payment_status_enum AS ENUM ('pending', 'completed', 'failed', 'refunded');
CREATE TYPE payment_currency_enum AS ENUM ('USD', 'VND');
CREATE TYPE course_level_enum AS ENUM ('beginner', 'intermediate', 'advanced');

-- 2. Bảng User (Lớp cha)
CREATE TABLE users (
    user_id SERIAL PRIMARY KEY,
    full_name VARCHAR(100) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL,
    password VARCHAR(255) NOT NULL,
    role user_role_enum DEFAULT 'student',
    date_of_birth DATE,
    avatar_url TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 3. Bảng Student (Lớp con - Quan hệ 1-1 với Users)
CREATE TABLE students (
    user_id INT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    ranking VARCHAR(50),
    bio TEXT,
    skills TEXT[], -- Lưu list<String> dưới dạng mảng
    interests TEXT[] -- Lưu list<String> dưới dạng mảng
);

-- 4. Bảng Instructor (Lớp con - Quan hệ 1-1 với Users)
CREATE TABLE instructors (
    user_id INT PRIMARY KEY REFERENCES users(user_id) ON DELETE CASCADE,
    bio TEXT,
    ranking VARCHAR(50),
    avg_rating FLOAT DEFAULT 0.0,
    exp_years INT,
    expertise_areas TEXT[] -- Lưu list<String>
);

-- 5. Bảng Category
CREATE TABLE categories (
    category_id SERIAL PRIMARY KEY,
    category_name VARCHAR(100) UNIQUE NOT NULL
);

-- 6. Bảng Course
CREATE TABLE courses (
    course_id SERIAL PRIMARY KEY,
    instructor_id INT NOT NULL REFERENCES instructors(user_id),
    title VARCHAR(255) NOT NULL,
    description TEXT,
    price DECIMAL(10, 2) DEFAULT 0,
    is_free BOOLEAN DEFAULT FALSE,
    language VARCHAR(50),
    level course_level_enum DEFAULT 'beginner', -- Beginner, Intermediate, Advanced
    thumbnail_url TEXT,
    estimated_duration_hours FLOAT,
    rating FLOAT DEFAULT 0.0,
    review_count INT DEFAULT 0,
    status course_status_enum DEFAULT 'pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- Bảng trung gian cho quan hệ N-N giữa Course và Category
CREATE TABLE course_categories (
    course_id INT REFERENCES courses(course_id) ON DELETE CASCADE,
    category_id INT REFERENCES categories(category_id) ON DELETE CASCADE,
    PRIMARY KEY (course_id, category_id)
);

-- 7. Bảng Module
CREATE TABLE modules (
    module_id SERIAL PRIMARY KEY,
    course_id INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    content_type VARCHAR(50), -- video, document, quiz
    content_url TEXT,
    duration_minutes FLOAT,
    order_index INT -- Thứ tự sắp xếp module trong khóa học
);

-- 8. Bảng Lesson
CREATE TABLE lessons (
    lesson_id SERIAL PRIMARY KEY,
    module_id INT NOT NULL REFERENCES modules(module_id) ON DELETE CASCADE,
    title VARCHAR(255) NOT NULL,
    description TEXT,
    order_index INT, -- Thứ tự bài học trong module
    estimated_duration_hours FLOAT
);

-- 9. Bảng Enrollment (Ghi danh)
CREATE TABLE enrollments (
    enrollment_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(user_id),
    course_id INT NOT NULL REFERENCES courses(course_id),
    enrolled_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    -- Lưu Map<LessonId, boolean> dưới dạng JSON
    -- Ví dụ: {"1": true, "2": false} (Lesson ID 1 đã học, 2 chưa xong)
    lesson_progress JSONB DEFAULT '{}', 
    
    -- Đảm bảo một học viên chỉ ghi danh một khóa học 1 lần
    UNIQUE(student_id, course_id) 
);

-- 10. Bảng Review
CREATE TABLE reviews (
    review_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(user_id),
    course_id INT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    rating FLOAT CHECK (rating >= 0 AND rating <= 5),
    comment TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 11. Bảng Payment
CREATE TABLE payments (
    payment_id SERIAL PRIMARY KEY,
    student_id INT NOT NULL REFERENCES students(user_id),
    course_id INT NOT NULL REFERENCES courses(course_id),
    amount DECIMAL(10, 2) NOT NULL,
    currency payment_currency_enum DEFAULT 'VND',
    status payment_status_enum DEFAULT 'pending',
    transaction_code VARCHAR(100),
    payment_gateway VARCHAR(50), -- Stripe, Paypal, VNPAY
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    completed_at TIMESTAMP WITH TIME ZONE
);

-- Indexing (Tạo chỉ mục để tăng tốc độ truy vấn thường dùng)
CREATE INDEX idx_course_instructor ON courses(instructor_id);
CREATE INDEX idx_module_course ON modules(course_id);
CREATE INDEX idx_lesson_module ON lessons(module_id);
CREATE INDEX idx_enrollment_student ON enrollments(student_id);
CREATE INDEX idx_review_course ON reviews(course_id);





-- ==============Tạo vài dữ liệu mẫu============
-- =============================================
-- 1. TẠO USER (Lớp cha)
-- =============================================
INSERT INTO users (full_name, email, password, role, date_of_birth, avatar_url) VALUES 
('Nguyễn Văn Giáo', 'giang.viena@email.com', 'hash_password_123', 'instructor', '1985-05-20', 'url_avatar_1'), -- ID: 1
('Trần Thị Giảng', 'giang.vienb@email.com', 'hash_password_456', 'instructor', '1990-08-15', 'url_avatar_2'), -- ID: 2
('Lê Học Viên', 'hoc.vien.a@email.com', 'hash_password_789', 'student', '2001-01-10', 'url_avatar_3'),     -- ID: 3
('Phạm Thị Trò', 'hoc.vien.b@email.com', 'hash_password_000', 'student', '2003-11-25', 'url_avatar_4');     -- ID: 4

-- =============================================
-- 2. TẠO INSTRUCTOR & STUDENT (Lớp con)
-- =============================================
-- ID 1 và 2 là Giảng viên
INSERT INTO instructors (user_id, bio, ranking, avg_rating, exp_years, expertise_areas) VALUES
(1, 'Tiến sĩ Khoa học máy tính với 10 năm kinh nghiệm.', 'Gold', 4.8, 10, ARRAY['Java', 'System Design', 'Database']),
(2, 'Chuyên gia Digital Marketing hàng đầu.', 'Silver', 4.5, 5, ARRAY['SEO', 'Content Marketing', 'Ads']);

-- ID 3 và 4 là Học viên
INSERT INTO students (user_id, ranking, bio, skills, interests) VALUES
(3, 'Newbie', 'Sinh viên năm cuối CNTT mong muốn học Web.', ARRAY['HTML', 'CSS'], ARRAY['Web Development', 'AI']),
(4, 'Bronze', 'Người đi làm muốn học thêm kỹ năng mềm.', ARRAY['Excel'], ARRAY['Marketing', 'Communication']);

-- =============================================
-- 3. TẠO CATEGORY (Danh mục)
-- =============================================
INSERT INTO categories (category_name) VALUES 
('Lập trình Web'), -- ID:1
('Khoa học dữ liệu'), -- ID:2
('Digital Marketing'), -- ID:3
('Kỹ năng mềm'); -- ID:4

-- =============================================
-- 4. TẠO COURSE (Khóa học)
-- =============================================
INSERT INTO courses (instructor_id, title, description, price, is_free, language, level, thumbnail_url, status) VALUES
(1, 'Lập trình Web Fullstack với NodeJS', 'Khóa học toàn diện từ A-Z', 1500000, FALSE, 'Vietnamese', 'intermediate', 'thumb_node.jpg', 'published'), -- ID: 1
(2, 'Nhập môn SEO Marketing', 'Hiểu về cách xếp hạng Google', 500000, FALSE, 'Vietnamese', 'beginner', 'thumb_seo.jpg', 'pending');        -- ID: 2

-- Gán Category cho Course (Bảng trung gian)
-- Khóa 1 thuộc danh mục Lập trình Web (ID 1)
-- Khóa 2 thuộc danh mục Marketing (ID 3)
INSERT INTO course_categories (course_id, category_id) VALUES 
(1, 1), 
(2, 3);

-- =============================================
-- 5. TẠO MODULE & LESSON
-- =============================================
-- >> Tạo Module cho Khóa 1 (NodeJS)
INSERT INTO modules (course_id, title, content_type, order_index) VALUES
(1, 'Chương 1: Giới thiệu NodeJS', 'video', 1), -- ID: 1
(1, 'Chương 2: Express Framework', 'video', 2); -- ID: 2

-- >> Tạo Lesson cho Module 1 (của Khóa 1)
INSERT INTO lessons (module_id, title, description, order_index, estimated_duration_hours) VALUES
(1, 'Cài đặt môi trường', 'Hướng dẫn cài Node và VSCode', 1, 0.5),  -- ID: 1
(1, 'Hello World', 'Chương trình đầu tiên', 2, 0.5);              -- ID: 2

-- >> Tạo Lesson cho Module 2 (của Khóa 1)
INSERT INTO lessons (module_id, title, description, order_index, estimated_duration_hours) VALUES
(2, 'Cấu trúc thư mục Express', 'Giải thích MVC', 1, 1.0);        -- ID: 3

-- =============================================
-- 6. TẠO ENROLLMENT (Ghi danh & Tiến độ)
-- =============================================
-- Học viên 3 đăng ký khóa 1
INSERT INTO enrollments (student_id, course_id, lesson_progress) VALUES
(3, 1, 
 '{
    "1": true, 
    "2": true, 
    "3": false
 }'::jsonb -- Học viên đã học xong bài 1, 2 nhưng chưa học bài 3
);

-- Học viên 4 đăng ký khóa 2
INSERT INTO enrollments (student_id, course_id, lesson_progress) VALUES
(4, 2, '{}'::jsonb);

-- =============================================
-- 7. TẠO REVIEW & PAYMENT
-- =============================================
INSERT INTO reviews (student_id, course_id, rating, comment) VALUES
(3, 1, 5.0, 'Khóa học rất hay, thầy dạy dễ hiểu!');

INSERT INTO payments (student_id, course_id, amount, currency, status, transaction_code, payment_gateway, completed_at) VALUES
(3, 1, 1500000, 'VND', 'completed', 'TRANS_001_ABC', 'VNPAY', NOW()),
(4, 2, 500000, 'VND', 'pending', 'TRANS_002_XYZ', 'MOMO', NULL);


-- ========== Trigger của hệ thống ============
-- Trigger 1: Tự động cập nhật rating cho các course khi có review.
CREATE OR REPLACE FUNCTION update_course_rating_and_cnt()
RETURNS TRIGGER AS $$
DECLARE
    _course_id INT;
BEGIN
    -- Trigger chạy khi bảng reviews thay đổi.
    IF (TG_OP = 'DELETE') THEN
        _course_id = OLD.course_id;
    ELSE
        _course_id = NEW.course_id;
    END IF;

    -- Cập nhật bảng course
    UPDATE courses
    SET rating = (
        SELECT AVG(rating)
        FROM reviews
        WHERE course_id = _course_id
    ),
    review_count = (
        SELECT COUNT(*)
        FROM reviews
        WHERE course_id = _course_id
    )
    WHERE course_id = _course_id;

    RETURN NULL;

END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trgr_update_course_rating_stats
AFTER INSERT OR UPDATE OR DELETE ON reviews
FOR EACH ROW
EXECUTE FUNCTION update_course_rating_and_cnt();
-- =============================================
-- Trigger 2: Cập nhật rating cho instructors
CREATE OR REPLACE FUNCTION update_avg_rating_instructor()
RETURNS TRIGGER AS $$
BEGIN
    IF OLD.rating IS DISTINCT FROM NEW.rating THEN
        UPDATE instructors
        SET avg_rating = (
            SELECT AVG(rating)
            FROM courses
            WHERE instructor_id = NEW.instructor_id
            AND status = 'published'
            AND review_count > 0
        )
        WHERE user_id = NEW.instructor_id;
    END IF;

    RETURN NULL;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trgr_update_avg_rating_instructor
AFTER UPDATE OF rating ON courses
FOR EACH ROW
EXECUTE FUNCTION update_avg_rating_instructor();