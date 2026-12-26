import React, {ComponentProps, useState, type ReactNode} from 'react';
import { Table, Drawer, type TableProps, ColumnProps, RowDataType, Button } from 'rsuite';
import 'rsuite/Drawer/styles/index.css';
import 'rsuite/Table/styles/index.css';

interface Props extends ComponentProps<'div'> {
	title: string;
	data: TableProps['data'];
	columns: Array<{
		header:string;
		key?:string;
		width?:number;
		flex?:number;
	}>;
};

export default function DataTable(props: Props): ReactNode {
	const [isOpen, setIsOpen] = useState(false);
	
	let meta:{ colWidth:Record<string, number> };
	let data = props.data!;
	if (!Array.isArray(data) && typeof (data as any)['meta'] === 'object') {
		meta = (data as any).meta;
		data = (data as any).data;
	}
	
	return (<>
		<Button onClick={()=>setIsOpen(true)}>Show Table</Button>
		<Drawer 
			placement='bottom' 
			open={isOpen} 
			size='full'
			onClose={()=>setIsOpen(false)}
		>
			<Drawer.Header>
				<Drawer.Title>{props.title}</Drawer.Title>
			</Drawer.Header>
			<Drawer.Body>
				<Table
					virtualized
					fillHeight={true}
					cellBordered={true}
					data={data}
				>
					{props.columns.map(({header, key, width, flex})=>{
						const dataKey = key ?? header.toLowerCase().replaceAll(/\s/g, '_');
						const props:ColumnProps<RowDataType> = {
							sortable: true,
						};
						
						if (width) {
							props.width = width;
						} else {
							props.flexGrow = flex ?? meta?.colWidth[dataKey] ?? 1;
						}
						return (
						<Table.Column 
							{...props}
						>
							<Table.HeaderCell>{header}</Table.HeaderCell>
							<Table.Cell dataKey={dataKey} />
						</Table.Column>);
					})}
				</Table>
			</Drawer.Body>
		</Drawer>
	</>);
}
