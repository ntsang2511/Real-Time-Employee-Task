const setRefreshTokenCookie = (res, token, role) => {
  res.cookie(`${role}_refresh_token`, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
  })
}
const clearRefreshTokenCookie = (res, role) => {
  res.clearCookie(`${role}_refresh_token`, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
  })
}
module.exports = { setRefreshTokenCookie, clearRefreshTokenCookie }