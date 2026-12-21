export type Performer = {
    name: string
    discipline: string
    photoSlug: string
}

export type ACCEvent = {
    monthLabel: string
    eventTitle: string
    eventHook: string
    film: {
        title: string
        posterSlug: string
        country: string
        year: string
        runtime: string
        language: string
        subtitles: string
        synopsis: string
        trailerUrl: string | null
    }
    screening: {
        date: string
        doorsTime: string
        startTime: string
        venue: string
        address: string
        ageGuidance: string
        mapUrl: string | null
    }
    performances: Performer[]
    ticket: {
        price: string
        url: string | null
        status: 'on-sale' | 'sold-out' | 'coming-soon'
        feeNote: string | null
    }
}

// ACC team: edit the two objects below each month. No design changes needed —
// any field can be set to "Details coming soon" until it's confirmed.

export const thisMonthEvent: ACCEvent = {
    monthLabel: 'This Month',
    eventTitle: 'Details coming soon',
    eventHook: 'We are bringing something sweet to your screens soon',
    film: {
        title: 'Details coming soon',
        posterSlug: 'this-month',
        country: '',
        year: '',
        runtime: '',
        language: '',
        subtitles: '',
        synopsis: 'We will be having a short synopsis will appear here once the film is confirmed.',
        trailerUrl: null,
    },
    screening: {
        date: '',
        doorsTime: '',
        startTime: '',
        venue: '',
        address: '',
        ageGuidance: '',
        mapUrl: null,
    },
    performances: [],
    ticket: {
        price: '£10',
        url: null,
        status: 'coming-soon',
        feeNote: null,
    },
}

export const nextMonthEvent: ACCEvent = {
    monthLabel: 'Coming Next Month',
    eventTitle: 'Details coming soon',
    eventHook: 'We are bringing something sweet to your screens soon',
    film: {
        title: '',
        posterSlug: 'next-month',
        country: '',
        year: '',
        runtime: '',
        language: '',
        subtitles: '',
        synopsis: 'We will be having a short synopsis will appear here once the film is confirmed.',
        trailerUrl: null,
    },
    screening: {
        date: '',
        doorsTime: '',
        startTime: '',
        venue: '',
        address: '',
        ageGuidance: '',
        mapUrl: null,
    },
    performances: [],
    ticket: {
        price: '£10',
        url: null,
        status: 'coming-soon',
        feeNote: null,
    },
}