import styled from 'styled-components/macro';
import tw from 'twin.macro';

const ContentContainer = styled.div`
    max-width: 1440px;
    ${tw`mx-4 lg:mx-8`};

    @media (min-width: 1520px) {
        margin-left: auto;
        margin-right: auto;
    }
`;
ContentContainer.displayName = 'ContentContainer';

export default ContentContainer;
