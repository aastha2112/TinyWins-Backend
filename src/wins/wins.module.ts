import { Module } from "@nestjs/common";
import { WinsService } from "./wins.service";


@Module({
    providers: [WinsService]
})

export class WinsModule {}