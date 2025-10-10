import type { User } from "./auth-context"

export interface UserRating {
  id: string
  ratedUserId: string
  raterUserId: string
  rating: number
  timestamp: string
}

export function rateUser(ratedUserId: string, raterUserId: string, rating: number): boolean {
  // Prevent self-rating
  if (ratedUserId === raterUserId) {
    return false
  }

  // Check if user has already rated this user
  const ratingsJson = localStorage.getItem("saci_ratings")
  const ratings: UserRating[] = ratingsJson ? JSON.parse(ratingsJson) : []

  const existingRating = ratings.find((r) => r.ratedUserId === ratedUserId && r.raterUserId === raterUserId)

  if (existingRating) {
    // Update existing rating
    existingRating.rating = rating
    existingRating.timestamp = new Date().toISOString()
  } else {
    // Add new rating
    const newRating: UserRating = {
      id: Date.now().toString(),
      ratedUserId,
      raterUserId,
      rating,
      timestamp: new Date().toISOString(),
    }
    ratings.push(newRating)
  }

  localStorage.setItem("saci_ratings", JSON.stringify(ratings))

  // Update user's average rating
  updateUserRating(ratedUserId)

  return true
}

function updateUserRating(userId: string): void {
  const ratingsJson = localStorage.getItem("saci_ratings")
  const ratings: UserRating[] = ratingsJson ? JSON.parse(ratingsJson) : []

  const userRatings = ratings.filter((r) => r.ratedUserId === userId)

  if (userRatings.length === 0) return

  const averageRating = userRatings.reduce((sum, r) => sum + r.rating, 0) / userRatings.length

  // Update user in users list
  const usersJson = localStorage.getItem("saci_users")
  if (!usersJson) return

  const users: User[] = JSON.parse(usersJson)
  const userIndex = users.findIndex((u) => u.id === userId)

  if (userIndex === -1) return

  users[userIndex].rating = averageRating
  users[userIndex].ratingCount = userRatings.length

  localStorage.setItem("saci_users", JSON.stringify(users))

  // Update current user if it's them
  const currentUserJson = localStorage.getItem("saci_user")
  if (currentUserJson) {
    const currentUser: User = JSON.parse(currentUserJson)
    if (currentUser.id === userId) {
      currentUser.rating = averageRating
      currentUser.ratingCount = userRatings.length
      localStorage.setItem("saci_user", JSON.stringify(currentUser))
    }
  }
}

export function getUserRating(ratedUserId: string, raterUserId: string): number | null {
  const ratingsJson = localStorage.getItem("saci_ratings")
  if (!ratingsJson) return null

  const ratings: UserRating[] = JSON.parse(ratingsJson)
  const rating = ratings.find((r) => r.ratedUserId === ratedUserId && r.raterUserId === raterUserId)

  return rating ? rating.rating : null
}

export function hasUserRated(ratedUserId: string, raterUserId: string): boolean {
  return getUserRating(ratedUserId, raterUserId) !== null
}
