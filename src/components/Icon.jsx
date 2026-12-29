// Original 16-unit drawings. Adjacent text or the control supplies the accessible name.
const paths = {
    upload: 'M8 10V1.5 M4 5.5l4-4 4 4 M1.5 10v3q0 1.5 1.5 1.5h10q1.5 0 1.5-1.5v-3',
    chevron: 'M2 5l6 6 6-6',
    image: 'M2 2.5h12v11H2z M2 12l3.5-3.5 2 2 3.5-4 3 3.5 M5 5.5h.2',
    right: 'M1.5 8h13 M9 2.5L14.5 8 9 13.5',
    download: 'M8 1.5v13 M2.5 9L8 14.5 13.5 9',
    check: 'M2.5 8.5L6.2 12.2 13.5 4.2',
    sun: 'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M8 1v1.5 M8 13.5V15 M1 8h1.5 M13.5 8H15 M3.05 3.05l1.06 1.06 M11.89 11.89l1.06 1.06 M3.05 12.95l1.06-1.06 M11.89 4.11l1.06-1.06',
    moon: 'M13.5 9.6A6 6 0 0 1 6.4 2.5a6 6 0 1 0 7.1 7.1z',
};

export default function Icon({ name, className }) {
    return (
        <svg className={className ? `icon ${className}` : 'icon'} viewBox="0 0 16 16" width="1em" height="1em"
            fill="none" stroke="currentColor" strokeWidth="1.3" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={paths[name]} />
        </svg>
    );
}
