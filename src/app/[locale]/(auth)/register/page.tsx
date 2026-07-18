import { MultistepRegisterForm } from '@/components/features/auth-page/components/multistep-register-form'

export default function RegisterPage() {
  return (
    <div className="bg-surface border-border w-full rounded-2xl border p-6 shadow-md sm:p-8 animate-in fade-in zoom-in-95 duration-200">
      <MultistepRegisterForm />
    </div>
  )
}
