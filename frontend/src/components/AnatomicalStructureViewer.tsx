import { List, ListItemButton, ListItemText, Paper, styled } from "@mui/material"

interface AnatomicalStructuresListProps {
    anatomicalStructures: {index: number, name: string, sliceIndices: number[]}[];
    selectedIndex: number | null;
    onStructureSelect: (index: number) => void;  
}

export default function AnatomicalStructuresList({anatomicalStructures, selectedIndex, onStructureSelect}: AnatomicalStructuresListProps) {

    return (
        <StyledAnatomicalStructuresList>
            <List>
                {anatomicalStructures.map(structure => {
                    return (
                        <ListItemButton
                            key={structure.index}
                            selected={structure.index === selectedIndex}
                            onClick={() => {
                            onStructureSelect(structure.index); 
                        }}>
                            <ListItemText
                                primary={structure.name}
                                secondary={`${structure.sliceIndices.length} slice${structure.sliceIndices.length === 1 ? "" : "s"}`}
                            />
                        </ListItemButton>
                    )
                })}
            </List>
        </StyledAnatomicalStructuresList>
    ); 

}

const StyledAnatomicalStructuresList = styled(Paper)(() => ({
    width: '500px', 
    textAlign: 'left', 
    height: 800,    
    maxHeight: 800,   // Alternative: use maxHeight if the list can be shorter
    overflow: 'auto', // enables scrolling when items overflow
})); 
