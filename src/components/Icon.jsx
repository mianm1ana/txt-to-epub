// Original 16-unit drawings. The surrounding control supplies the accessible name.
const paths = {
    sun: 'M8 5a3 3 0 1 0 0 6 3 3 0 0 0 0-6z M8 1v1.5 M8 13.5V15 M1 8h1.5 M13.5 8H15 M3.05 3.05l1.06 1.06 M11.89 11.89l1.06 1.06 M3.05 12.95l1.06-1.06 M11.89 4.11l1.06-1.06',
    moon: 'M13.5 9.6A6 6 0 0 1 6.4 2.5a6 6 0 1 0 7.1 7.1z',
};

export default function Icon({ name }) {
    return (
        <svg className="icon" viewBox="0 0 16 16" width="1em" height="1em"
            fill="none" stroke="currentColor" strokeWidth="1.1" strokeLinecap="round"
            strokeLinejoin="round" aria-hidden="true" focusable="false">
            <path d={paths[name]} />
        </svg>
    );
}
