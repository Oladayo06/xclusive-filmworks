import type { APIRoute } from 'astro'
import { env } from 'cloudflare:workers'

export const prerender = false

export const POST: APIRoute = async ({ request }) => {
    try {
        const body = (await request.json()) as Record<string, string>
        const { formType, name, email } = body

        // Honeypot check — bots tend to fill every field, real users never see this one
        if (body.website) {
            // Pretend success so bots don't learn they were caught
            return new Response(JSON.stringify({ success: true }), {
                status: 200,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        if (!name || !email) {
            return new Response(JSON.stringify({ error: 'Missing required fields' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        // Turnstile verification
        const turnstileToken = body['cf-turnstile-response']
        if (!turnstileToken) {
            return new Response(JSON.stringify({ error: 'No Turnstile token received by the backend.' }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        const turnstileSecret = (env as any).TURNSTILE_SECRET_KEY as string
        const verifyRes = await fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
            method: 'POST',
            headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
            body: new URLSearchParams({
                secret: turnstileSecret,
                response: turnstileToken,
            }),
        })
        const verifyData = (await verifyRes.json()) as { success: boolean }

        if (!verifyData.success) {
            return new Response(JSON.stringify({
                error: `Verification failed: ${JSON.stringify((verifyData as any)['error-codes'] ?? 'unknown')}`
            }), {
                status: 400,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        const emailBody = Object.entries(body)
            .filter(([key]) => key !== 'cf-turnstile-response' && key !== 'website')
            .map(([key, value]) => `${key}: ${value}`)
            .join('\n')

        const resendApiKey = (env as any).RESEND_API_KEY as string
        const notifyEmail = (env as any).NOTIFY_EMAIL as string

        const resendRes = await fetch('https://api.resend.com/emails', {
            method: 'POST',
            headers: {
                Authorization: `Bearer ${resendApiKey}`,
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                from: 'Xclusive Filmworks <hello@xclusivefilmworks.com>',
                to: notifyEmail.split(',').map((email) => email.trim()),
                reply_to: email,
                subject: `New ${formType || 'Website'} Submission`,
                text: emailBody,
            }),
        })

        if (!resendRes.ok) {
            const errorText = await resendRes.text()
            return new Response(JSON.stringify({ error: errorText }), {
                status: 502,
                headers: { 'Content-Type': 'application/json' },
            })
        }

        return new Response(JSON.stringify({ success: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
        })
    } catch {
        return new Response(JSON.stringify({ error: 'Server error' }), {
            status: 500,
            headers: { 'Content-Type': 'application/json' },
        })
    }
}