// Original 16-unit drawings. Adjacent text supplies the accessible name.
const paths = {
    upload: 'M8 10V1.5 M4 5.5l4-4 4 4 M1.5 10v3q0 1.5 1.5 1.5h10q1.5 0 1.5-1.5v-3',
    chevron: 'M2 5l6 6 6-6',
    image: 'M2 2.5h12v11H2z M2 12l3.5-3.5 2 2 3.5-4 3 3.5 M5 5.5h.2',
    right: 'M1.5 8h13 M9 2.5L14.5 8 9 13.5',
    download: 'M8 1.5v13 M2.5 9L8 14.5 13.5 9',
    list: 'M1.5 3h.3 M5.5 3h9 M1.5 8h.3 M5.5 8h9 M1.5 13h.3 M5.5 13h9',
};

export default function Icon({ name }) {
    return (
        <svg className="icon" viewBox="0 0 16 16" width="1em" height="1em"
            fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={paths[name]} />
        </svg>
    );
}
