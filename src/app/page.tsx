import { auth, signIn, signOut } from "@/auth"

export default async function Page() {
  const session = await auth()

  return (
    <main style={{ fontFamily: "monospace", padding: "2rem" }}>
      <h1>next-auth _log UnknownAction reproduction</h1>
      <p>
        <strong>next-auth:</strong> 5.0.0-beta.31 &nbsp;|&nbsp;
        <strong>@auth/core:</strong> 0.41.2
      </p>
      <hr />

      {session ? (
        <>
          <p>Signed in as: {session.user?.email}</p>
          <form
            action={async () => {
              "use server"
              await signOut()
            }}
          >
            <button type="submit">Sign out</button>
          </form>
        </>
      ) : (
        <>
          <p>Not signed in.</p>
          <form
            action={async () => {
              "use server"
              await signIn()
            }}
          >
            <button type="submit">Sign in</button>
          </form>
        </>
      )}

      <hr />
      <h2>How to reproduce the error</h2>
      <p>
        With the server running, POST to <code>/api/auth/_log</code>:
      </p>
      <pre
        style={{
          background: "#f4f4f4",
          padding: "1rem",
          borderRadius: "4px",
          overflowX: "auto",
        }}
      >
        {`curl -X POST http://localhost:3000/api/auth/_log \\
  -H "Content-Type: application/json" \\
  -d '{"level":"error","message":"test"}'`}
      </pre>
      <p>
        Check the server logs — you will see:
        <br />
        <code>
          [auth][error] UnknownAction: Cannot parse action at /api/auth/_log
        </code>
      </p>
      <p>
        This also occurs automatically when <code>debug: true</code> is set and
        any auth interaction happens, as Auth.js&apos;s client-side logger POSTs
        to <code>/_log</code> which is not in the recognized action list of{" "}
        <code>@auth/core@0.41.2</code>.
      </p>
    </main>
  )
}
