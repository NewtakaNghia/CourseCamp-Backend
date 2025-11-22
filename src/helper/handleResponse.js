export const handleSuccessResponse = (
    code = 200,
    message = "Xử lý thành công",
    meta = null
) => {
    return {
        status : "Success",
        code,
        message,
        meta
    }
}

export const handleErrorResponse = (
    code = 500,
    message = "Xử lý thất bại"
) => {
    return {
        status : "Error",
        code,
        message
    }
}