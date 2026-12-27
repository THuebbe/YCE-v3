import Link from "next/link";
import { AuthFrame } from "@/features/auth/components/auth-frame";
import { SignInGate } from "@/features/auth/components/sign-in-gate";

export default function SignInPage() {
	return (
		<AuthFrame
			// No account yet: the plans first, then sign up (decided 2026-10-19)
			footer={
				<>
					New to YardCard Elite?{" "}
					<Link href="/pricing" className="font-bold text-action-text hover:underline">
						See plans and start a free trial
					</Link>
				</>
			}
		>
			{/* The Clerk form, or a repair for a signed-in browser the server doesn't see */}
			<SignInGate />
		</AuthFrame>
	);
}
