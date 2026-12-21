import { useEffect, useRef } from 'react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export type ShowcaseProject = {
    title: string
    meta?: string
    imageUrl?: string
    href?: string
}

type Props = {
    eyebrow: string
    heading: string[]
    sub?: string
    ctaLabel?: string
    ctaHref?: string
    projects: ShowcaseProject[]
}

export default function ProjectShowcaseScroll({ eyebrow, heading, sub, ctaLabel, ctaHref, projects }: Props) {
    const sectionRef = useRef<HTMLElement>(null)
    const trackRef = useRef<HTMLUListElement>(null)

    useEffect(() => {
        const section = sectionRef.current
        const track = trackRef.current
        if (!section || !track) return

        const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
        const isSmallScreen = window.innerWidth < 900

        // Reduced motion or small screens: skip the scroll-hijack entirely, use the native
        // touch-friendly horizontal scroll row defined in CSS below instead.
        if (prefersReducedMotion || isSmallScreen) return

        let tween: gsap.core.Tween | undefined

        const setup = () => {
            tween?.scrollTrigger?.kill()
            tween?.kill()

            const getScrollAmount = () => Math.max(0, track.scrollWidth - track.clientWidth)

            tween = gsap.to(track, {
                x: () => -getScrollAmount(),
                ease: 'none',
                scrollTrigger: {
                    trigger: section,
                    start: 'top top',
                    end: () => '+=' + getScrollAmount(),
                    scrub: 0.6,
                    pin: true,
                    anticipatePin: 1,
                    invalidateOnRefresh: true,
                },
            })
        }

        setup()

        const refresh = () => ScrollTrigger.refresh()
        const t1 = setTimeout(refresh, 300)
        const t2 = setTimeout(refresh, 1200)
        window.addEventListener('load', refresh)
        window.addEventListener('resize', refresh)

        const imgs = track.querySelectorAll('img')
        imgs.forEach((img) => {
            if (!img.complete) img.addEventListener('load', refresh)
        })

        return () => {
            clearTimeout(t1)
            clearTimeout(t2)
            window.removeEventListener('load', refresh)
            window.removeEventListener('resize', refresh)
            tween?.scrollTrigger?.kill()
            tween?.kill()
        }
    }, [projects])

    return (
        <section className="psc" ref={sectionRef} aria-label={eyebrow}>
            <div className="psc-intro">
                <p className="psc-eyebrow">{eyebrow}</p>
                <h2 className="psc-heading">
                    {heading.map((line, i) => (
                        <span key={i}>
                            {line}
                            {i < heading.length - 1 && <br />}
                        </span>
                    ))}
                </h2>
                {sub && <p className="psc-sub">{sub}</p>}
                {ctaLabel && (
                    <a href={ctaHref || '#'} className="psc-cta">
                        {ctaLabel}
                    </a>
                )}
            </div>

            <div className="psc-track-wrap">
                <ul className="psc-track" ref={trackRef}>
                    {projects.map((p, i) => (
                        <li className="psc-card" key={i}>
                            <a href={p.href || '#'} className="psc-card-link">
                                <span className="psc-card-image-wrap">
                                    {p.imageUrl && (
                                        <img
                                            src={p.imageUrl}
                                            alt={p.title}
                                            loading="lazy"
                                            decoding="async"
                                            className="psc-card-image"
                                        />
                                    )}
                                </span>
                                <h3 className="psc-card-title">{p.title}</h3>
                                {p.meta && <p className="psc-card-meta">{p.meta}</p>}
                            </a>
                        </li>
                    ))}
                </ul>
            </div>

            <style>{`
                .psc {
                    position: relative;
                    display: grid;
                    grid-template-columns: minmax(260px, 400px) 1fr;
                    gap: 56px;
                    align-items: center;
                    padding: 110px var(--section-padding-x);
                    overflow: hidden;
                    background: #0A0A0A;
                }

                .psc-intro {
                    min-width: 0;
                }

                .psc-eyebrow {
                    color: var(--color-accent-media, #CC0000);
                    text-transform: uppercase;
                    letter-spacing: 1.5px;
                    font-size: 12.5px;
                    margin-bottom: 18px;
                }

                .psc-heading {
                    font-family: var(--font-heading);
                    font-size: clamp(28px, 4vw, 48px);
                    line-height: 1.08;
                    color: #F5F5F5;
                    margin-bottom: 18px;
                }

                .psc-sub {
                    color: #A0A0A0;
                    font-size: 14.5px;
                    line-height: 1.7;
                    margin-bottom: 28px;
                    max-width: 360px;
                }

                .psc-cta {
                    display: inline-flex;
                    align-items: center;
                    gap: 8px;
                    border: 1px solid #292929;
                    color: #F5F5F5;
                    padding: 13px 24px;
                    border-radius: 4px;
                    text-decoration: none;
                    font-size: 13px;
                    transition: border-color 0.25s ease, background 0.25s ease;
                }

                .psc-cta:hover,
                .psc-cta:focus-visible {
                    border-color: var(--color-accent-media, #CC0000);
                    background: rgba(204, 0, 0, 0.06);
                }

                .psc-track-wrap {
                    overflow: hidden;
                    min-width: 0;
                }

                .psc-track {
                    list-style: none;
                    display: flex;
                    gap: 28px;
                    margin: 0;
                    padding: 0;
                    width: max-content;
                    will-change: transform;
                }

                .psc-card {
                    flex-shrink: 0;
                    width: min(78vw, 400px);
                }

                .psc-card-link {
                    display: block;
                    text-decoration: none;
                    color: inherit;
                    border-radius: 4px;
                }

                .psc-card-link:focus-visible {
                    outline: 2px solid var(--color-accent-media, #CC0000);
                    outline-offset: 4px;
                    border-radius: 6px;
                }

                .psc-card-image-wrap {
                    display: block;
                    width: 100%;
                    aspect-ratio: 4 / 3;
                    overflow: hidden;
                    border-radius: 6px;
                    background: #111111;
                    border: 1px solid #292929;
                    margin-bottom: 18px;
                }

                .psc-card-image {
                    width: 100%;
                    height: 100%;
                    object-fit: cover;
                    display: block;
                    transition: transform 0.5s ease;
                }

                .psc-card-link:hover .psc-card-image,
                .psc-card-link:focus-visible .psc-card-image {
                    transform: scale(1.045);
                }

                .psc-card-title {
                    font-family: var(--font-heading);
                    font-size: 19px;
                    color: #F5F5F5;
                    margin: 0 0 6px;
                }

                .psc-card-meta {
                    color: #A0A0A0;
                    font-size: 13px;
                    margin: 0;
                }

                @media (max-width: 899px) {
                    .psc {
                        grid-template-columns: 1fr;
                        gap: 32px;
                        padding: 72px var(--section-padding-x);
                    }

                    .psc-track-wrap {
                        overflow-x: auto;
                        margin: 0 calc(-1 * var(--section-padding-x));
                        padding: 0 var(--section-padding-x) 8px;
                        scroll-snap-type: x proximity;
                        -webkit-overflow-scrolling: touch;
                    }

                    .psc-card {
                        scroll-snap-align: start;
                    }
                }

                @media (prefers-reduced-motion: reduce) {
                    .psc-card-image {
                        transition: none;
                    }
                }
            `}</style>
        </section>
    )
}