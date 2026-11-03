function shouldAllowReviewExport(user, targetUserId) {
  if (!user) {
    return false;
  }
  if (user.isAdmin) {
    return true;
  }
  return String(user._id) === String(targetUserId);
}

module.exports = { shouldAllowReviewExport };
