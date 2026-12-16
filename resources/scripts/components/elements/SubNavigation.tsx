import styled from 'styled-components/macro';
import tw from 'twin.macro';

const SubNavigation = styled.div`
    ${tw`w-full overflow-x-auto`};
    background-color: var(--tc-bg-topbar);
    border-bottom: 1px solid var(--tc-border);

    & > div {
        ${tw`flex items-center text-sm mx-auto px-3 py-2`};
        max-width: 1200px;
        gap: 6px;

        & > a,
        & > div {
            ${tw`inline-flex items-center py-1.5 px-3 no-underline whitespace-nowrap transition-all duration-150`};
            color: var(--tc-text-secondary);
            border: 1px solid transparent;
            border-radius: 7px;
            font-size: 13px;

            &:hover {
                color: var(--tc-text);
                background-color: var(--tc-bg-elevated);
            }

            &:active,
            &.active {
                color: var(--tc-text);
                background-color: var(--tc-accent-soft);
                border-color: var(--tc-accent-500);
            }
        }
    }
`;

export default SubNavigation;
