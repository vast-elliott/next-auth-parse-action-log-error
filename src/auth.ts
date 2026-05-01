import NextAuth from "next-auth"
import Credentials from "next-auth/providers/credentials"

export const { auth, handlers, signIn, signOut } = NextAuth({
  providers: [
    Credentials({
      credentials: {
        username: { label: "Username" },
        password: { label: "Password", type: "password" },
      },
      authorize(credentials) {
        if (
          credentials.username === "test" &&
          credentials.password === "test"
        ) {
          return { id: "1", name: "Test User", email: "test@example.com" }
        }
        return null
      },
    }),
  ],
  // debug: true causes the client-side Auth.js logger to POST messages to
  // /api/auth/_log, which @auth/core@0.41.2 (bundled with next-auth@5.0.0-beta.31)
  // does not recognize as a valid action, throwing:
  //   [auth][error] UnknownAction: Cannot parse action at /api/auth/_log
  debug: true,
  secret: process.env.AUTH_SECRET,
})
