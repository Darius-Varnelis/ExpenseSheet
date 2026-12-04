
export function LoginPage(){
    return (
        <div className = "min-h-screen bg-gray-950 text-white flex items-center justify-center p-8">
            <div className="bg-slate-800/50 border border-slate-700 rounded-md p-8 max-w-md w-full text-center">
                <h1>Expense Sheet</h1>
                <p>Log in!</p>
                <a href = "/auth/signin?callbackUrl=http://localhost:5173/">Sign in with Google</a>
            </div>
        </div>
    )
}